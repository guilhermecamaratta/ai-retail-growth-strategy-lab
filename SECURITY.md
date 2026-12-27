# Security and privacy

This repository has a public static site and an optional local app. All data is synthetic. No production system is connected. These controls reduce risk, but they do not guarantee absolute security.

## The public site

- Open to everyone, with no login, password or key.
- Only static files are published. The server code is not part of the site.
- The analyst runs in the visitor's browser. Questions are not sent anywhere.
- A content security policy blocks network connections, external scripts, inline styles, frames and forms (`connect-src 'none'`).
- No cookies, analytics, tracking, external fonts or third-party files.
- `npm run build:public` fails if the build contains API routes, credential names, source maps or server files.

## The optional local server

- Listens only on `127.0.0.1` and checks the host and the origin of each request.
- Accepts only JSON, with limits on size, length and frequency.
- Reads the key only from the server environment. The browser never receives it.
- Gives the model four read-only tools and checks every argument.
- Stops after four rounds of tools, after a timeout, or after 12 live questions in one session.
- Never returns or logs the provider's error details.
- Has no tool that browses, runs code, reads files or changes anything.

In live mode, your question and the synthetic results go to the AI provider. Do not type private information.

## Before hosting the live mode

It would need sign-in, permissions, a quota per user, distributed rate limits, HTTPS, access logs without sensitive content and abuse controls. A system prompt is not a security control.

## Build and deployment

- Workflow actions are pinned to a commit, not to a tag.
- Workflows start with read-only permission. Only the deployment job can publish to Pages.
- Installation ignores package scripts.
- Each push runs the tests, the file scan and a scan of the full Git history for secrets. Reports are not published as artifacts.

## If a secret is exposed

Revoke it at the provider first, then replace it. Deleting it from a file or from the history does not make it safe again. Report it in private and never paste it in an issue.

Automatic scans find known patterns, not every possible secret.
