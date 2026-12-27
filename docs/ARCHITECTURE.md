# Architecture

```
src/
  config.json        name, port and links
  about.json         the company, the people and the problem of the study
  data/dataset.js    synthetic data from a fixed seed
  lib/model.js       every calculation used in the app
  lib/tools.js       the four read-only analyst tools
  lib/toolkit.js     tool list, schemas and argument checks
  lib/guided.js      question rules and answer templates
  lib/runtime.js     chooses the browser rules or the local server
  deck/              slide text, slide layouts and detail cards
  pages/             the other pages of the app
  ui/                shared stage, controls and charts
server/
  index.mjs          local server and request checks
  agent.mjs          optional OpenAI tool loop
scripts/             checks, PDF and screenshots
tests/               models, tools, guided and live analyst
```

## One source for every number

The slides, the calculators, the prototype, the analyst and the tests call the same functions in `src/lib/model.js`. A number cannot be different in two places.

## Presentation

Each slide is drawn on a fixed canvas of 1440 by 810 points and scaled to the screen. On a phone, the text of the slide appears below it at a readable size. The PDF is printed from the same slides, so its text can be selected and searched.

`src/deck/hints.js` writes the detail cards from the model. `src/ui/hint.jsx` shows one card at a time, on hover, keyboard focus or tap, outside the scaled slide so the text keeps a readable size. Without its provider, as in the PDF, the slides stay static. Animations stop when the visitor asks the system for less motion.

Links use the part after `#`, such as `#/present/direction`. This works on static hosting without server rules.

## Two analyst paths

**Guided, in the browser.** Keyword rules score the question and choose one calculation. Numbers in the question become inputs. A template writes the answer. When no rule matches, the analyst says so and runs nothing.

**Live, on a local server.** `server/agent.mjs` sends the question and the tool list to the OpenAI API. The model may ask for up to three tools per round, for up to four rounds. The server checks each request, runs the function and returns the result. The final answer goes to the browser with the evidence.

Both paths call `toolkit.call`. It refuses unknown tools, unknown arguments, missing arguments, wrong types and values out of range.

## Public build

`npm run build:public` sets a build-time switch. The code that calls the local server is removed from the bundle, and the page gets a policy that blocks network connections. `scripts/check-public-build.mjs` confirms both.

## State

The app has no accounts and no database. Nothing is stored. A reload returns to the starting values.

## Visual identity

This study has its own look: night blue and apricot, Plus Jakarta Sans, a dark stage with an answer band under each slide. Colors used in charts were checked for color-blind readers, and no information depends on color alone.
