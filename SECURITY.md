# Security and privacy

This project includes a local educational reference application and a public static demonstration. All fixtures are generated, all business entities are fictional and no production service is connected. No guarantee of absolute security is made.

## Release boundary

No configured API key, access token, environment file, customer export, production hostname, deployment ID, private document or real organization's asset is included. The repository starts with its own Git history. Runtime logs and generated build artifacts are ignored.

## Public demonstration

The public site is intentionally open to everyone without login or credentials. It deploys only static assets. Guided analysis runs in the visitor's browser and never invokes the model-backed server. No API key or access token is required, read or published by the public runtime. Questions entered in guided mode are not sent to an AI provider.

The public build removes the local API request paths and adds a Content Security Policy with `connect-src 'none'`. A build check verifies those boundaries. The separate local backend remains available for an operator to configure privately; its API routes are not deployed to GitHub Pages.

The deployment workflow uploads only `dist/`, runs only on the main branch or explicit workflow dispatch, and uses GitHub-managed short-lived credentials for Pages. It does not receive a model API key.

## Local backend protections

- Local loopback binding, Host validation and exact same-origin checks for POST requests.
- JSON-only input, request-size limits, question-length bounds and basic local rate limiting.
- API credentials read only on the server, never sent to the browser.
- An explicit operator-selected model, provider timeout and four-round tool limit.
- Two allowlisted tools; strict argument validation and deterministic calculations.
- A twelve-request local session budget for live AI calls.
- No arbitrary code execution, external browsing, file-read tool or business-system mutation.
- Application errors do not include provider response bodies, full request details or arbitrary exceptions.
- No analytics, tracking scripts, external fonts or third-party browser assets.

## Before hosting the model-backed backend

Add authentication, per-user authorization, persistent quotas, distributed rate limits, deployment-specific CSRF protections, transport security, access auditing without sensitive content and appropriate abuse controls. A system prompt alone is not a security boundary. Do not put private information into a model prompt.

If a credential has been exposed elsewhere, revoke and rotate it at its provider. Removing a value from this project does not invalidate an older copy. Report a potential exposure privately; never post secrets in an issue.

The public-file check and Gitleaks catch known patterns, not every possible secret. Dependency audit results describe known advisories at the time of the check, not a guarantee about future vulnerabilities.
