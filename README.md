# Evadapt website preview

Next.js App Router + React + TypeScript, exported as static files for the selected cPanel hosting. The source and preview are separate from the ML Lab. No credentials or private research artifacts are included.

## Run locally

Use Node.js 24 LTS and npm.

```sh
npm ci
npm run build
npm run preview
```

Open http://127.0.0.1:4173. `PORT=4174 npm run preview` uses another local port. `npm run dev` runs the development server on localhost:3000.

## Verify

```sh
npm run typecheck
npm test
npm run build
npm run test:browser
```

Browser checks use an isolated headless Chrome profile (installed Google Chrome by default). Set `PLAYWRIGHT_CHANNEL=chromium` after installing Playwright Chromium to use that instead. Start the preview first; set `PREVIEW_URL` if it uses another port.

## Pages and content

- `/`: approved opening copy and current wireframe bioreactor, exported directly from Paper.
- `/approach/`: intended experience and conceptual bioreactor story.
- `/research/`: public research philosophy, broad questions and synthetic context.
- `/progress/`: broad stages with no fabricated completion status or dates.
- `/progress/why-simulation/`: example public research note.
- `/build-with-us/`: invitation and interactive contact preview.
- `/eu-first/`: the European preference, sovereignty mission and customer-control principles.
- `/privacy/`: factual notice for the local preview.

Content lives in the corresponding `src/app/**/page.tsx` files. Shared design is in `src/app/globals.css`; page styles are CSS Modules. `src/components/BioreactorStory.tsx` reuses `public/bioreactor.svg`, including cropped vector views on mobile. `design-reference/` contains direct Paper JSX exports used during implementation, not private research documents. These references are not copied to the exported site.

## Preview limitations and launch

Contact uses direct mailto links to joao@evadapt.eu and a copy-address button. Email drafts are handled by the visitor’s chosen email client; the website does not submit or store messages or claim delivery. Never put SMTP credentials or API keys in public files.

To deploy later, upload the **contents** of `out/` to cPanel's `public_html`. Keep directory structure and dotfiles. Static export needs no Node process in cPanel. The included `.htaccess` serves the site's custom 404; no SPA rewrite is required. The website preview was deployed to https://evadapt.eu on 2 November 2026. Scaleway Essential cPanel hosts the static export; the domain uses the hosting nameservers, AutoSSL is active and HTTP redirects to HTTPS. The owner created joao@evadapt.eu, and cPanel reports its email authentication as valid. The contact page links directly to this mailbox; the website uses direct email instead of a form and search indexing remains disabled. End-to-end email delivery has not been verified. Search indexing remains disabled for the initial introduction stage; change it only on owner request.

Fonts are self-hosted Inter Tight and IBM Plex Mono; their licenses are included in `public/font-licenses/`. IBM Plex Mono is the web substitute for Paper's mono labels. No tracking or external font services are used.

The current product name is Evadapt. The repository folder and historical Paper design exports retain the earlier BatchWise name. The wireframe illustration uses slightly softened orange (`#EF5B2A`); smaller brand accents retain the original orange.

### Repeatable deployment from this Mac

Save the existing cPanel password once in macOS Keychain (enter it in Terminal, never in source or chat):

    npm run deploy:setup

Then publish with:

    npm run deploy

This runs typecheck, tests and the production build before uploading over explicit FTPS with certificate validation and encrypted data connections. The password is read from Keychain in memory; it is never placed in command arguments, files or logs. macOS may ask to unlock Keychain or approve access. Run setup again after changing the hosting password.

Unchanged live files are verified and skipped. Changed files are backed up in ignored `.deploy/backups/`, transferred under a temporary name, then renamed into place. Dependencies are published before HTML. Interrupted transfers reconnect up to three times; rerunning the command resumes by skipping matching files. `.htaccess` is preserved and remote files are not deleted. Each published file is checked against its HTTPS content, with a summary in `.deploy/latest.json`.

To check an existing deployment without reading credentials or uploading:

    npm run deploy:verify

This is a macOS Keychain workflow; another machine needs its own credential setup. File replacements are atomic individually, not an atomic switch of the entire website.


The website follows the device colour scheme by default. The header selector offers System, Light and Dark, with the preference saved as `evadapt-theme` in browser local storage. The maintained next-themes provider applies the resolved theme before hydration; CSS follows the system when JavaScript is unavailable. Orange illustration/research panels retain their approved colours in either theme.

The public invitation is aimed first at technical co-founders and incubators. It uses the approved professional founder biography, direct email and high-level verified development milestones. The conceptual story has native Detect/Adapt/Learn anchors; all scenes remain visible without JavaScript. Motion is restricted to CSS interaction feedback and the mobile-menu entrance under no-preference.
