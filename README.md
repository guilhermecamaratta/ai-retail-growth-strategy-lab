# AI Retail Growth Strategy Lab

**[Open the live app](https://guilhermecamaratta.github.io/ai-retail-growth-strategy-lab/)** | **[Download the presentation (PDF)](https://github.com/guilhermecamaratta/ai-retail-growth-strategy-lab/raw/refs/heads/main/docs/presentation.pdf)** | [Screenshots](#screenshots) | [AI analyst](#the-ai-analyst) | [Run locally](#run-locally)

![The first slide of the presentation](docs/screenshots/presentation.jpg)

A personal product study by **Guilherme Camaratta**. It takes one business problem from diagnosis to a decision, with an interactive presentation, working calculators, a product prototype and an AI analyst that can only read and calculate.

> **Educational study.** All data is synthetic. All companies, people and situations are fictional. There is no link to any real organization, and no commercial result is claimed.

## The question

A retailer keeps growing, but almost all of the growth comes from paid media, and each paid buyer costs more. How can it grow the channels it owns without risking the volume it already has?

**The recommendation:** Keep paid media steady, run one small referral pilot with a holdout group, and expand only if it brings truly new buyers and pays for itself.

## What is in the app

The app is open to everyone. No login, password or key is needed.

- **Present:** 13 slides on a dark stage, with study question, answer band, notes, sources and fullscreen.
- **Explore:** the whole argument on one page, by part.
- **Lab:** four connected calculators: acquisition mix, diversification, referral funnel and pilot economics.
- **Prototype:** a phone with the member referral journey and the rule behind each screen.
- **Analyst:** questions answered with the study's own calculations.
- **Appendix:** definitions, tables and experiment design.

## Screenshots

### The diagnosis

Click any period to read its mix and cost. Paid growth hides a fall in owned channels.

![The diagnosis](docs/screenshots/diagnosis.jpg)

### Explore

Every slide with its points and sources.

![Explore](docs/screenshots/overview.jpg)

### Lab

Change one assumption and see the target, the volume guardrail and the pilot result.

![Lab](docs/screenshots/decision-lab.jpg)

### Prototype

The phone shows only what a member would see. The rules stay outside the device.

![Prototype](docs/screenshots/workflow.jpg)

### AI analyst

This screenshot shows guided mode, which does not call an AI model.

![The analyst with an answer and its evidence](docs/screenshots/ai-analyst.jpg)

## What I built

I worked alone on the product strategy, the interface, the frontend, the backend, the data generator, the models, the tests and the documentation.

- Synthetic history of seven acquisition channels over five periods
- RICE ranking where impact comes from a published rule
- Referral economics that charge the reward on every purchase, not only on new ones
- A decision rule to stop, iterate or expand
- A five-step phone prototype with eligibility and reward checks

## The AI analyst

The analyst has four tools. None of them can change anything.

| Tool                      | What it returns                                                            | Type      |
| ------------------------- | -------------------------------------------------------------------------- | --------- |
| `get_growth_diagnosis`    | Growth, paid and owned shares, cost per paid buyer                         | Read      |
| `rank_channels`           | The channel ranking and its inputs                                         | Read      |
| `simulate_referral_pilot` | Twelve-month result for a participation and a share of truly new purchases | Calculate |
| `get_decision_rules`      | The stop, iterate and expand rules                                         | Read      |

There are two modes, and the app always shows which one is active.

|                       | Guided analyst                                   | Live AI analyst                                              |
| --------------------- | ------------------------------------------------ | ------------------------------------------------------------ |
| Where                 | The public site, and the local app without a key | Only on your own computer                                    |
| Who picks the tool    | Fixed keyword rules                              | A language model, through the OpenAI API                     |
| Who writes the answer | A text template                                  | The language model                                           |
| Network               | None                                             | Calls the provider with your own key                         |
| Limits                | One question at a time                           | Four rounds of tools, a timeout and 12 questions per session |

Both modes use the same tools and the same argument checks. Every answer shows the tools that ran and their results. The live mode was tested with simulated provider responses, not with a real key.

```mermaid
flowchart LR
    Q[Question] --> G[Guided rules<br/>public site]
    Q --> L[Language model<br/>optional, local]
    G --> T[Four read-only tools]
    L --> T
    T --> D[Synthetic data and models]
    T --> A[Answer and evidence]
    A --> H[A person decides]
```

## Main assumptions

- Seven channels and five 90-day periods, generated from a fixed seed
- 9,000 eligible members a month, 80% exposed, 27% share, 1.6 invitations each, 9% buy
- $14 reward per attributed purchase, $96 contribution per new purchase, $1,400 a month to run and $38,000 to build
- 25% return needed before any expansion

What to keep in mind:

- An attributed purchase is not proof of a new purchase. Only a holdout group can show that.
- Rewards are paid on every attributed purchase, so a popular program can still lose money.
- The ranking starts a discussion. It is not a launch order.

The formulas are in the [methodology](docs/METHODOLOGY.md).

## Run locally

You need Node.js 22.12 or newer.

```sh
npm ci --ignore-scripts
npm run dev
```

Open http://127.0.0.1:4411. Everything works without a key.

| Command                         | What it does                                             |
| ------------------------------- | -------------------------------------------------------- |
| `npm test`                      | Runs the tests                                           |
| `npm run scan`                  | Looks for secrets and private files in the tracked files |
| `npm run build` and `npm start` | Builds and serves the local app                          |
| `npm run build:public`          | Builds and checks the public site                        |
| `npm run build:pdf`             | Prints the slides to `docs/presentation.pdf`             |
| `npm run capture`               | Updates the screenshots                                  |

The last two need an installed Chrome and a public build.

### Optional live mode

Set `OPENAI_API_KEY` and `OPENAI_MODEL` in the environment of the server process. Use your own values and never commit them. Without both, the app stays in guided mode. See [security](SECURITY.md).

## Technology

React, Vite, Node.js and JavaScript, with charts written as SVG. The OpenAI API is optional. The only fonts are open source and served by the site itself.

More detail: [architecture](docs/ARCHITECTURE.md), [deployment](docs/DEPLOYMENT.md) and [checks](docs/VERIFICATION.md).

## Author

**Guilherme Camaratta.** Personal study in product strategy, frontend, backend and AI.

No reuse license is granted at this time. Dependencies keep their own licenses.
