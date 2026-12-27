# Architecture

The React interface provides Present, Explore, Decision Lab, Product Workflow, AI Analyst and Appendix views. The presentation uses 16:9 canvases and dedicated navigation, notes, index and fullscreen controls. Browser state is ephemeral. There is no account store, production data source, mailing integration or remote mutation.

`src/data.js` generates deterministic synthetic fixtures. `src/domain.js` defines the pure metrics, scenario calculations, safety routes and guided demonstration. The frontend and backend share these functions so numerical results follow the same definitions.

`server/index.mjs` hosts the local UI and two application endpoints: GET `/api/status` reports whether live mode is configured; POST `/api/agent` validates a study question and invokes the analyst. The server uses Vite middleware in development and serves only built static assets in production mode.

`server/agent.mjs` contains the OpenAI API adapter and bounded tool loop. The model can request only a summary or a validated scenario calculation. Tool evidence is returned to the user. No model-generated code is evaluated. The agent has no write tools. The guided fallback is explicitly deterministic and does not claim to be a model response.

All API credentials are process-environment inputs on the server. No environment file is supplied. The browser receives only public study content, assistant text and tool evidence.

The screenshot gallery captures the actual local UI. `scripts/build-presentation.py` builds a fresh presentation using the project's public content and those screenshots. PDF generation does not require or ingest private source material.

## Public static deployment

The `public-demo` build routes guided analysis directly to shared domain functions in the browser and omits calls to local API routes. GitHub Pages publishes only the Vite `dist/` artifact. The public runtime never imports the server-side provider adapter or uses credentials. A build-time check verifies that no server API paths or credential names remain in browser JavaScript. The optional model-backed Node runtime remains a separate local mode.
