# Public deployment

Live URL: https://guilhermecamaratta.github.io/ai-retail-growth-strategy-lab/

Provider: GitHub Pages. Source: this repository's `main` branch through `.github/workflows/deploy-pages.yml`.

## Visitor access

The site has no sign-in, password, registration or API-key requirement. It serves the synthetic study interface and all credential-free interactions. Guided analysis is deterministic and entirely browser-side. It does not invoke a live model or send questions to a provider.

## Build and publish

`npm run build:public` builds with the correct repository base path, omits backend calls and verifies the resulting assets. The workflow installs locked dependencies, runs the tracked-file scan, tests and public build, then publishes only `dist/`. GitHub manages deployment credentials; no deployment token or model API key is committed or provided to the build.

The project remains runnable locally with `npm run dev`. A local operator can separately configure the Node backend for live AI. That backend and any associated credentials are not deployed to this public site.

## Verification

Check the Pages deployment for the intended main-branch commit, then verify anonymous HTTPS access and exercise the presentation, models, workflow and guided analyst in a browser. Keep the live link in the README and repository Website field. A successful build alone is not proof that the public URL is serving correctly.
