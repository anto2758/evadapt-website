#!/usr/bin/env python3
"""Deploy Evadapt's static export over FTPS using macOS Keychain credentials."""
import argparse
from datetime import datetime, timezone
import fcntl
import io
from ftplib import FTP_TLS, error_perm, error_temp
import json
from pathlib import Path, PurePosixPath
import ssl
import subprocess
import sys
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import Request, urlopen

REPO = Path(__file__).resolve().parents[1]
HOST = 'pf-014.whm.fr-par.scw.cloud'
ACCOUNT = 'cpe0005414'
SERVICE = 'eu.evadapt.website.ftps'
SITE = 'https://evadapt.eu/'


def save_password():
    # A final -w makes security prompt directly; the password never enters argv.
    subprocess.run(['/usr/bin/security', 'add-generic-password', '-U',
                    '-a', ACCOUNT, '-s', SERVICE, '-w'], check=True)
    print('Hosting password saved in macOS Keychain. Run npm run deploy.')


def saved_password():
    result = subprocess.run(['/usr/bin/security', 'find-generic-password',
                             '-a', ACCOUNT, '-s', SERVICE, '-w'],
                            capture_output=True, text=True)
    if result.returncode:
        raise RuntimeError('Hosting password is unavailable. Run npm run deploy:setup first.')
    return result.stdout.removesuffix('\n')


def site_files(root):
    if not (root / 'index.html').is_file():
        raise ValueError('Static export missing. Run npm run build first.')
    paths = list(root.rglob('*'))
    if any(path.is_symlink() for path in paths):
        raise ValueError('Refusing to publish an export containing symbolic links.')
    files = [p for p in paths if p.is_file() and p.name != '.htaccess']
    # Publish hashed dependencies before the HTML that references them.
    return sorted(files, key=lambda p: (2 if p.suffix == '.html' else
                  0 if p.relative_to(root).parts[0] == '_next' else 1, str(p)))


def live_bytes(relative):
    request = Request(SITE + quote(relative), headers={'Cache-Control': 'no-cache'})
    try:
        with urlopen(request, timeout=30) as response:
            return response.read()
    except HTTPError as exc:
        if exc.code == 404:
            return None
        raise


def connect(password):
    ftp = FTP_TLS(context=ssl.create_default_context(), timeout=60)
    try:
        ftp.connect(HOST, 21)
        ftp.login(ACCOUNT, password)
        ftp.prot_p()
        ftp.cwd('public_html')
        return ftp
    except Exception:
        ftp.close()
        raise


def upload_file(path, relative, password):
    temporary = relative + '.evadapt-upload'
    for attempt in range(1, 4):
        try:
            with connect(password) as ftp:
                parent = PurePosixPath(relative).parent
                for directory in reversed([parent, *parent.parents]):
                    if str(directory) == '.':
                        continue
                    try:
                        ftp.mkd(str(directory))
                    except error_perm as exc:
                        if not str(exc).startswith('550'):
                            raise
                with path.open('rb') as stream:
                    ftp.storbinary('STOR ' + temporary, stream)
                ftp.rename(temporary, relative)
            if live_bytes(relative) != path.read_bytes():
                raise RuntimeError('Live file differs after upload: ' + relative)
            return
        except ssl.SSLCertVerificationError:
            raise
        except (OSError, EOFError, error_temp):
            # A late FTP reply can time out even after the file was published.
            try:
                if live_bytes(relative) == path.read_bytes():
                    return
            except OSError:
                pass
            if attempt == 3:
                raise
            print(f'Transfer interrupted: {relative}; reconnecting ({attempt}/3).', flush=True)


def deploy_htaccess(password):
    """Upload the hosting configuration alone; restore the old one if the site stops loading."""
    new = (REPO / 'public' / '.htaccess').read_bytes()
    before = live_bytes('index.html')
    with connect(password) as ftp:
        chunks = []
        ftp.retrbinary('RETR .htaccess', chunks.append)
        previous = b''.join(chunks)
        backup = REPO / '.deploy' / 'backups' / datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ') / '.htaccess'
        backup.parent.mkdir(parents=True, exist_ok=True)
        backup.write_bytes(previous)
        ftp.storbinary('STOR .htaccess.evadapt-upload', io.BytesIO(new))
        ftp.rename('.htaccess.evadapt-upload', '.htaccess')
        try:
            # Compare with the live page from just before, not a local build (build IDs change).
            if before is None or live_bytes('index.html') != before:
                raise RuntimeError('Home page differs after the configuration change')
        except (OSError, RuntimeError):
            ftp.storbinary('STOR .htaccess', io.BytesIO(previous))
            raise RuntimeError('Site check failed; the previous .htaccess was restored (backup: ' + str(backup) + ')')
    print('Hosting configuration live; home page verified. Backup: ' + str(backup))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--setup', action='store_true', help='Save the existing hosting password in Keychain')
    mode.add_argument('--verify', action='store_true', help='Verify the live export without credentials or uploads')
    mode.add_argument('--htaccess', action='store_true', help='Upload only the hosting configuration, with a rollback check')
    args = parser.parse_args()
    if args.setup:
        save_password()
        return
    if args.htaccess:
        deploy_htaccess(saved_password())
        return
    root = REPO / 'out'
    files = site_files(root)
    state = REPO / '.deploy'
    state.mkdir(exist_ok=True)
    with (state / 'lock').open('w') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise RuntimeError('Another Evadapt deployment is already running.')
        password = None if args.verify else saved_password()
        run = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
        uploaded = 0
        for index, path in enumerate(files, 1):
            relative = path.relative_to(root).as_posix()
            previous = live_bytes(relative)
            if previous == path.read_bytes():
                print(f'[{index}/{len(files)}] Verified: {relative}', flush=True)
                continue
            if args.verify:
                raise RuntimeError('Live file differs: ' + relative)
            if previous is not None:
                backup = state / 'backups' / run / relative
                backup.parent.mkdir(parents=True, exist_ok=True)
                backup.write_bytes(previous)
            print(f'[{index}/{len(files)}] Uploading: {relative}', flush=True)
            upload_file(path, relative, password)
            uploaded += 1
        (state / 'latest.json').write_text(json.dumps({
            'ok': True, 'finished': run, 'verified': len(files), 'uploaded': uploaded,
        }, indent=2) + '\n')
        print(f'Live verification passed: {len(files)} files match; {uploaded} uploaded.')


if __name__ == '__main__':
    try:
        main()
    except (OSError, EOFError, error_perm, error_temp, RuntimeError, ValueError,
            subprocess.CalledProcessError) as exc:
        print('Deployment stopped:', exc, file=sys.stderr)
        sys.exit(1)
