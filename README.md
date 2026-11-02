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
- `/privacy/`: factual notice for the local preview.

Content lives in the corresponding `src/app/**/page.tsx` files. Shared design is in `src/app/globals.css`; page styles are CSS Modules. `src/components/BioreactorStory.tsx` reuses `public/bioreactor.svg`, including cropped vector views on mobile. `design-reference/` contains direct Paper JSX exports used during implementation, not private research documents. These references are not copied to the exported site.

## Preview limitations and launch

The contact form is intentionally local-only. It validates input and shows an explicit preview confirmation; it never sends a request, stores a draft or claims an email was delivered. Drafts are cleared on navigation/reload. Before launch, configure a reviewed delivery endpoint with the actual recipient and replace the preview confirmation/privacy copy. Do not put SMTP credentials or API keys in public files.

To deploy later, upload the **contents** of `out/` to cPanel's `public_html`. Keep directory structure and dotfiles. Static export needs no Node process in cPanel. The included `.htaccess` serves the site's custom 404; no SPA rewrite is required. The website preview was deployed to https://evadapt.eu on 2 November 2026. Scaleway Essential cPanel hosts the static export; the domain uses the hosting nameservers, AutoSSL is active and HTTP redirects to HTTPS. The owner created joao@evadapt.eu, and cPanel reports its email authentication as valid. The contact page links directly to this mailbox; the form remains a local-only preview and search indexing remains disabled. End-to-end email delivery has not been verified. Remove the preview `robots` noindex setting only after public copy, privacy and contact delivery are ready.

Fonts are self-hosted Inter Tight and IBM Plex Mono; their licenses are included in `public/font-licenses/`. IBM Plex Mono is the web substitute for Paper's mono labels. No tracking or external font services are used.

The current product name is Evadapt. The repository folder and historical Paper design exports retain the earlier BatchWise name. The wireframe illustration uses slightly softened orange (`#EF5B2A`); smaller brand accents retain the original orange.
