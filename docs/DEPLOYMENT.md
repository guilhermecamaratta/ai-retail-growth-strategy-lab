# Deployment

**Live app:** https://guilhermecamaratta.github.io/ai-retail-growth-strategy-lab/

The site is on GitHub Pages. A push to `main` starts `.github/workflows/deploy-pages.yml`:

1. Install the locked dependencies without running their scripts.
2. Scan the tracked files and run the tests.
3. Build the public site and check its contents.
4. Publish only the `dist/` folder.

GitHub creates a short-lived credential for the deployment. The repository has no deployment token and no AI key.

A second workflow, `check.yml`, runs the tests and scans the full history for secrets on every push and pull request.

## After a deployment

Confirm that both workflows passed, that the deployment points to the expected commit, and that the site opens in a private window. Then try the slides, the calculators, the prototype and the analyst. A green build alone does not prove that the site works.

The live AI mode is never deployed.
