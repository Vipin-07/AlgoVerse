<div align="center">

<img src="public/assets/images/logo.png" width="110" alt="AlgoVerse logo"/>

# AlgoVerse

**Learn algorithms through examples, practice and visual explanations.**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-1F2937?style=flat-square&logo=express)](https://expressjs.com/)

[Live website](https://algoverseweb.xyz/) · [Explore the source](public/) · [Architecture](docs/ARCHITECTURE.md) · [Download source ZIP](https://github.com/Vipin-07/AlgoVerse/archive/refs/heads/main.zip)

<img src="public/assets/images/og-image.png" alt="AlgoVerse project preview" width="90%"/>

</div>

## Overview

AlgoVerse is a student-built learning platform that makes core data structures and algorithms easier to understand. A lesson combines explanations, code examples, exercises with hints and solutions, and quizzes with instant feedback. The optional Vera assistant adds conversational study help using the Groq API.

## Highlights

| Area | What you can try |
| --- | --- |
| Core DSA | Arrays, lists, stacks, queues and searching |
| Graph algorithms | BFS, DFS, shortest paths, topological sorting and more |
| Dynamic programming | Practice recurrences and common patterns |
| DSA journal | Focused articles on 15 algorithmic topics |
| Vera | Optional AI chat and browser speech interaction |
| Account features | Browser-local demo profile and preferences |

## Run locally

Requirements: Node.js 20+ and npm.

1. Download the [ZIP](https://github.com/Vipin-07/AlgoVerse/archive/refs/heads/main.zip) and extract it, or clone the repository.
2. Open the project directory and run:

```bash
npm ci
npm start
```

3. Open **http://localhost:5000**. On Windows, you can also double-click `start-chatbot.bat` after installing Node.js. Lessons and quizzes work without an API key; Vera explains when it is in demo mode.

For optional integrations, copy `.env.example` to `.env` and fill in your own values.

| Variable | Purpose |
| --- | --- |
| `PORT` | Local Express port (default 5000) |
| `GROQ_API_KEY` | Optional key to enable Vera responses |
| `GROQ_MODEL` | Optional model override |
| `STRIPE_SECRET_KEY` | Optional server-side Stripe checkout configuration |
| `ENABLE_LIVE_CHECKOUT` | Defaults to false; only enable after implementing verified fulfillment |
| `PUBLIC_URL` | Base address for hosted checkout return URLs |
| `DEMO_CHECKOUT` | Set true for local simulation with no Stripe key; disabled in production |

Do not enter real personal or payment details into the demo. Never publish `.env` or API keys. No paid features are activated by the checkout return page. Live checkout is disabled by default; implement payment verification and real entitlement storage before enabling it.

## Project structure

```text
AlgoVerse/
├── api/                 Express app and Vercel API routes
├── docs/                Architecture notes
├── public/              Public pages, learning guides and SEO files
│   └── assets/
│       ├── css/         Shared styles
│       ├── images/      Logo and preview image
│       ├── js/          Client interactions and local demo helpers
│       └── media/       Project walkthrough video
├── tests/               Automated smoke checks
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── start-chatbot.bat    Windows launcher
├── render.yaml
├── vercel.json
└── README.md
```

## Quality checks

```bash
npm test
```

The smoke tests cover public routes, key assets, API health, chat demo, safe checkout simulation and local demo-password hashing. Real Groq and Stripe calls are not made by the test suite.

## Deployment

The Vercel configuration serves the `public/` website and the API functions under `/api/`. Render uses the root Node application. Configure your own server environment before enabling any external integrations.

## Limits and next steps

- Account and preferences are local to one browser; production sign-in and authorization require a server-side identity system.
- Lesson completion in the course UI is session-based.
- Real paid access needs verified payment webhooks and a durable entitlement store.
- No unverified learner counts, interview outcomes, or business metrics are claimed.

## Contribute

Try a lesson and share feedback or [propose a worked graph example](https://github.com/Vipin-07/AlgoVerse/issues/8).

[Contribution guide](CONTRIBUTING.md) · [Open issues](https://github.com/Vipin-07/AlgoVerse/issues)

If this project has been useful to you, consider starring it on GitHub. Feedback and thoughtful contributions are welcome.

## Developer

**Vipin Bhardwaj** · B.Tech Computer Science & Engineering (AI), Class of 2028

[GitHub](https://github.com/Vipin-07) · [LinkedIn](https://www.linkedin.com/in/vipin-bhardwaj-55a5a93a9/)

Fork the repository or download a copy to experiment independently; changes to your own copy do not modify the original project.
