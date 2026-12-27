# AI Retail Growth Strategy Lab

**[Open the live demo](https://guilhermecamaratta.github.io/ai-retail-growth-strategy-lab/)** · **[Download the presentation (PDF)](https://github.com/guilhermecamaratta/ai-retail-growth-strategy-lab/raw/refs/heads/main/docs/presentation.pdf)** · [Platform screenshots](#platform-in-action) · [AI agent architecture](#the-ai-agent) · [Run locally](#run-locally)

An **independent personal Product case study** combining a business problem, a testable recommendation, interactive decision models and a working **read-only AI analyst**.

**Developed independently by Guilherme Camaratta**, including product strategy, UX, **frontend and backend**, synthetic data generation, deterministic models, AI tool orchestration and documentation.

> **Educational study only.** Every dataset, organization, entity and operational scenario in this repository is fictional or programmatically generated. There is no affiliation with a real organization, no real customer data and no claim of measured commercial impact.

![Presentation-first platform](docs/screenshots/presentation.jpg)

## Try it online

**[Open the platform](https://guilhermecamaratta.github.io/ai-retail-growth-strategy-lab/)** — no login, password, registration or API key is required. Try the presentation controls, Explore views, filters, decision models, workflow prototype and guided analyst.

The public site is a **static, credential-free demonstration** hosted on GitHub Pages. Guided analysis runs entirely in the browser, with synthetic data and no AI provider calls. It is labeled as deterministic. The optional model-backed agent remains in the separate local Node.js backend; it is not exposed by the public deployment.

## The product problem

How can a fictional retailer diversify acquisition without confusing attributed conversions with genuinely incremental demand?

**Proposed direction:** Run a bounded referral experiment while protecting baseline demand and contribution margin.

The recommendation is a hypothesis to test, not a record of an executed business initiative.

## Platform structure

The interface is organized around **Present, Explore, Decision Lab, Feature Prototype or Monitoring, AI Analyst and Appendix**. Present mode uses a 16:9 slide canvas, previous/next controls, keyboard navigation, speaker notes, a slide index, sources and fullscreen. Explore provides the argument and detailed metrics; the lab and workflow remain interactive. The presentation PDF matches the on-screen slide deck.

## What I built

- Six-channel acquisition dashboard with synthetic data
- Transparent RICE prioritization and confidence assumptions
- Referral economics and causal incrementality simulator
- Controlled referral lifecycle prototype
- Read-only AI analyst with inspectable tool evidence
- A complete English interface, reproducible local runtime, tests and a downloadable presentation.
- A presentation-first layout with neutral text branding, a distinct palette and system typography.

## Platform in action

### Dashboard and diagnosis

![Dashboard and synthetic metrics](docs/screenshots/overview.jpg)

Metrics are computed from [generated fixtures](src/data.js). The dashboard presents a synthetic observation, not evidence about a real company.

### Interactive decision lab

![Decision lab and adjustable assumptions](docs/screenshots/decision-lab.jpg)

Change coverage and effectiveness assumptions, inspect the calculations and export the resulting scenario. The model separates observed fixture values from assumed effects.

### Product workflow

![Working product workflow](docs/screenshots/workflow.jpg)

Preview an invitation without sending it. Simulate a qualified purchase. Complete the safety window before approving a demo reward. Let a qualified invited buyer start a new cycle. All actions are local simulations; no messages, payments, rewards or contract changes are executed.

### AI analyst and evidence

![Analyst workspace with read-only tool evidence](docs/screenshots/ai-analyst.jpg)

The screenshot shows **guided demo mode**, which runs without credentials and is clearly labeled as deterministic. The same interface supports the real AI tool-calling backend when the operator supplies their own server-side API configuration.

## The AI agent

The backend implements a bounded **OpenAI API tool-calling analyst** in [server/agent.mjs](server/agent.mjs). It has two allowlisted tools:

| Tool               | Role                                                                        | Authority      |
| ------------------ | --------------------------------------------------------------------------- | -------------- |
| `get_case_summary` | Retrieve aggregate metrics and breakdowns from the generated study dataset. | Read only      |
| `compare_scenario` | Recalculate a scenario with validated percentage assumptions.               | Calculate only |

The model selects tools, the server validates every call, deterministic functions calculate the result, and the model turns those results into an explanation. The interface exposes **tool names and results as evidence**, not hidden model reasoning.

```mermaid
flowchart LR
    Q[Study question] --> G[Local request gate]
    G --> A[Bounded AI analyst]
    A --> T[Allowlisted read-only tools]
    T --> D[Synthetic fixtures + deterministic models]
    D --> A
    A --> R[Explanation + tool evidence]
    R --> H[Human judgment]
```

The agent cannot browse, run arbitrary code, read arbitrary files, send messages, execute transactions, change contracts or modify business systems. It has no access to private data. Its scope controls reduce risk; they are not a guarantee against every model error. Validate its conclusions against the tool results.

**Two honest operating modes:**

- **Guided demo:** no API key and no model call. A deterministic study companion explains predefined calculations and guardrails. It is not presented as generated AI output.
- **Live AI:** the backend calls the OpenAI Chat Completions API with function tools, a four-round limit, a provider timeout and a local twelve-request session budget. The model is selected by the operator. Actual availability and billing depend on that account.

Queries use the full synthetic study dataset. Dashboard filters are not automatically passed to the analyst. User questions and synthetic aggregates are sent to the configured provider in live mode; do not enter sensitive information.

Live provider calls were **not exercised with a production credential** for this release. Tool orchestration and provider-error handling are verified with mocked responses.

## Model assumptions and decision boundaries

- 6,000 eligible people and an assumed 18% purchase rate
- A $9 reward for each attributed buyer and $62 contribution for each incremental buyer
- A $1,600 fixed pilot cost; participation and causal incrementality remain adjustable

- Do not equate attributed conversions with causal lift.
- Count a buyer once under one acquisition origin.
- Use a randomized holdout, fraud checks and contribution-margin stops.

See [methodology](docs/METHODOLOGY.md) for formulas, definitions and limits.

## Run locally

Use **Node.js 22.12 or later** and npm:

```sh
npm ci --ignore-scripts
npm run dev
```

Open **http://127.0.0.1:4411**. Dashboard, models, workflow and guided analyst run without credentials.

```sh
npm test
npm run scan
npm run build
npm start
```

`npm start` serves the built application locally. The server binds to loopback and requires same-origin POST requests. The public demo is deployed separately as a static site; this local server is not exposed on GitHub Pages.

### Optional live AI configuration

Supply **your own** `OPENAI_API_KEY` and `OPENAI_MODEL` through the server process environment or a secret manager. No configured credential, environment file or production identifier is included. Both variables are required to activate live mode; otherwise the application stays in guided mode. `PORT` optionally changes the local port.

Credentials never enter the frontend bundle. Provider payloads are not returned as application errors or written to logs. Exposing the model-backed backend publicly would require authentication, authorization, persistent per-user quotas and appropriate monitoring. These requirements do not apply to visiting the credential-free static demo. See [security guidance](SECURITY.md).

## Deploy the public demo

`npm run build:public` produces the static site with the correct repository base path and a content policy that blocks browser API connections. The build verification rejects server API paths and credential references in browser assets. Only `dist/` is uploaded by the GitHub Pages workflow; server code, environment files and credentials are excluded.

A push to `main` runs the tests and publishes the static demonstration through GitHub Actions. Deployment uses GitHub-managed short-lived workflow credentials, with no manually supplied deployment token in the repository. See [deployment notes](docs/DEPLOYMENT.md).

## Presentation and documentation

- [Presentation PDF](docs/presentation.pdf): problem, strategy, platform screenshots, AI architecture, assumptions and next steps.
- [Methodology and formulas](docs/METHODOLOGY.md).
- [Architecture and runtime boundaries](docs/ARCHITECTURE.md).
- [Security](SECURITY.md).

The PDF is assembled from the nine captured web presentation canvases in `docs/slides/`; its searchable text comes from the same rendered canvases in `docs/slide-text.json`. Update those captures after changing a slide, then rebuild with Python and ReportLab:

```sh
python -m pip install -r requirements.txt
python scripts/build-presentation.py
```

## Technology

React · Vite · Node.js · JavaScript · OpenAI API tool calling · deterministic domain models · ReportLab.

## Author and scope

**Guilherme Camaratta** — independent personal study across product strategy, frontend, backend and AI orchestration. This repository contains an educational implementation, not a real organization's software or an operating business.

No open-source reuse license is granted at this time. Third-party dependencies retain their respective licenses.
