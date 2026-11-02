import importlib.util
import io
from contextlib import redirect_stdout
from ftplib import error_perm
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import unittest
from unittest.mock import patch, MagicMock

spec = importlib.util.spec_from_file_location('deploy', Path(__file__).parents[1] / 'scripts/deploy.py')
deploy = importlib.util.module_from_spec(spec)
spec.loader.exec_module(deploy)


class DeploymentTests(unittest.TestCase):
    def test_assets_precede_html_and_hosting_configuration_is_excluded(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            for name in ['index.html', '.htaccess', '_next/static/new.js', 'approach/index.html', 'approach/index.txt']:
                target = root / name
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(name)
            files = deploy.site_files(root)
            self.assertNotIn(root / '.htaccess', files)
            self.assertEqual(files[0], root / '_next/static/new.js')
            self.assertTrue(all(p.suffix == '.html' for p in files[-2:]))

    def test_export_symlinks_are_rejected_before_upload(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'index.html').write_text('site')
            (root / 'linked').symlink_to('/etc/hosts')
            with self.assertRaises(ValueError):
                deploy.site_files(root)

    def test_keychain_setup_prompts_without_password_in_arguments(self):
        with patch.object(deploy.subprocess, 'run') as run:
            with redirect_stdout(io.StringIO()):
                deploy.save_password()
        command = run.call_args.args[0]
        self.assertEqual(command[-1], '-w')
        self.assertNotIn('-A', command)
        self.assertNotIn('input', run.call_args.kwargs)

    def test_keychain_read_does_not_echo_or_trim_password(self):
        with patch.object(deploy.subprocess, 'run', return_value=subprocess.CompletedProcess([], 0, ' test-secret \n', '')):
            with redirect_stdout(io.StringIO()) as output:
                self.assertEqual(deploy.saved_password(), ' test-secret ')
        self.assertEqual(output.getvalue(), '')

    def test_upload_timeout_reconnects_and_publishes_temporary_file(self):
        with TemporaryDirectory() as directory:
            path = Path(directory) / 'index.html'
            path.write_bytes(b'new page')
            failed, working = MagicMock(), MagicMock()
            failed.__enter__.return_value = failed
            working.__enter__.return_value = working
            failed.storbinary.side_effect = TimeoutError('interrupted')
            with patch.object(deploy, 'connect', side_effect=[failed, working]) as connect:
                with patch.object(deploy, 'live_bytes', side_effect=[b'old', b'new page']):
                    with redirect_stdout(io.StringIO()):
                        deploy.upload_file(path, 'approach/index.html', 'test-secret')
            self.assertEqual(connect.call_count, 2)
            self.assertEqual(working.storbinary.call_args.args[0], 'STOR approach/index.html.evadapt-upload')
            working.rename.assert_called_once_with('approach/index.html.evadapt-upload', 'approach/index.html')

    def test_login_failure_is_not_retried(self):
        with TemporaryDirectory() as directory:
            path = Path(directory) / 'index.html'
            path.write_text('site')
            with patch.object(deploy, 'connect', side_effect=error_perm('530 Login authentication failed')) as connect:
                with self.assertRaises(error_perm):
                    deploy.upload_file(path, 'index.html', 'test-secret')
            self.assertEqual(connect.call_count, 1)

    def test_completed_upload_is_accepted_after_control_connection_times_out(self):
        with TemporaryDirectory() as directory:
            path = Path(directory) / 'index.html'
            path.write_bytes(b'new page')
            with patch.object(deploy, 'connect', side_effect=TimeoutError('late reply')) as connect:
                with patch.object(deploy, 'live_bytes', return_value=b'new page'):
                    deploy.upload_file(path, 'index.html', 'test-secret')
            self.assertEqual(connect.call_count, 1)

    def test_failed_https_recovery_probe_still_retries_ftp(self):
        with TemporaryDirectory() as directory:
            path = Path(directory) / 'index.html'
            path.write_bytes(b'new page')
            with patch.object(deploy, 'connect', side_effect=TimeoutError('FTP outage')) as connect:
                with patch.object(deploy, 'live_bytes', side_effect=TimeoutError('HTTPS outage')):
                    with redirect_stdout(io.StringIO()):
                        with self.assertRaises(TimeoutError):
                            deploy.upload_file(path, 'index.html', 'test-secret')
            self.assertEqual(connect.call_count, 3)

    def test_timeout_retries_are_bounded(self):
        with TemporaryDirectory() as directory:
            path = Path(directory) / 'index.html'
            path.write_bytes(b'new page')
            with patch.object(deploy, 'connect', side_effect=TimeoutError('no response')) as connect:
                with patch.object(deploy, 'live_bytes', return_value=b'old'):
                    with redirect_stdout(io.StringIO()):
                        with self.assertRaises(TimeoutError):
                            deploy.upload_file(path, 'index.html', 'test-secret')
            self.assertEqual(connect.call_count, 3)


if __name__ == '__main__':
    unittest.main()
