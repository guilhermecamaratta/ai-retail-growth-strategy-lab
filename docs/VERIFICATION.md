# Release verification

The initial public release was checked locally before publication.

- 16 automated tests passed, covering synthetic totals, denominators, scenario boundaries, evidence-aware routing, allowed tools, server-only authorization and mocked provider errors.
- The Vite production build completed successfully.
- The tracked-file credential check passed; redacted Gitleaks scanning reported no findings.
- The dependency audit returned zero known vulnerabilities for the installed dependency set at verification time.
- The presentation contains nine 16:9 pages, assembled from the same public web slide canvases, with searchable text captured from those canvases.
- The screenshot gallery contains five actual platform captures: Present, Explore, Decision Lab, Product Workflow and AI Analyst.
- Browser checks exercised filtering, scenario boundaries, workflow states, guided analyst output and presentation controls. The final screens were reviewed after reload, and the captured presentation is the source for the PDF.

Live OpenAI calls were not exercised with production credentials. The screenshots use guided demo mode, which is explicitly deterministic. A passing test or scan is not a guarantee of production security, future dependency safety or measured business impact.
