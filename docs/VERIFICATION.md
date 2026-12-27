# Checks

This page lists what is checked before a release and what is not.

## Automatic

`npm test` covers:

- the same synthetic data on every run;
- totals, shares and scenario limits;
- the decision and safety rules;
- detail cards with complete text and numbers from the model;
- different guided answers for different questions, with the evidence behind each one;
- no network request in the public build;
- the live analyst with simulated provider responses: allowed tools, rejected tools, round limit and hidden provider errors;
- the local server's origin checks.

`npm run scan`, `npm run build:public`, `npm audit` and a Gitleaks scan of the full history also run before a release.

## By hand, in a browser

- Every slide on a desktop screen and in the PDF, with no text cut or overlapping.
- Every detail card with the mouse, and with a tap at 390 points wide, inside the screen.
- Every page at 1440 and 390 points wide, with no sideways scroll and no console error.
- Keyboard, wheel, index, notes, sources and fullscreen controls.
- Each calculator, the full prototype and each suggested question.

## Not covered

- The live mode was not tested with a real key or a real model.
- There was no test with users, and no formal accessibility certification.
- A passing scan does not guarantee that a project has no vulnerability.
- The study makes no claim about commercial results.
