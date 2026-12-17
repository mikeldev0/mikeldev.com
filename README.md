<p align="center">
  <img src="./public/favicon.svg" width="96" height="96" alt="MikelDev logo" />
</p>

# Mikel Echeverria Portfolio

[![Astro](https://img.shields.io/badge/Astro-7-ff5d01?style=flat-square&logo=astro&logoColor=white)](https://astro.build)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![pnpm](https://img.shields.io/badge/pnpm-required-f69220?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io)

Personal portfolio for **Mikel Echeverria**, a software engineer based in Pamplona who builds APIs with Python and Django, web applications with TypeScript and React, and privacy-focused AI tools.

[Live site](https://www.mikeldev.com) • [GitHub](https://github.com/mikeldev0) • [LinkedIn](https://www.linkedin.com/in/mikel-echeverria) • [Email](mailto:mikel@mikeldev.com)

![Portfolio preview](./public/photo.webp)

## Overview

This repository contains a server-rendered Astro portfolio designed to communicate professional experience, selected projects, availability, and contact paths without unnecessary marketing noise.

The site is built as a personal credibility asset: recruiters, technical leads, teams, and freelance clients should be able to scan what Mikel does, what he has built, and how to contact him quickly.

## Features

- **Astro on Cloudflare Workers** with lightweight client scripts only where interactivity is needed.
- **Responsive portfolio sections** for hero, experience, projects, about, and footer content.
- **Internationalization** through local JSON dictionaries for English, Spanish, French, German, and Italian.
- **Theme controls** with light/dark mode support.
- **Optional GitHub pinned projects** fetched from the GitHub GraphQL API when credentials are provided.
- **Seasonal holiday effects** that respect reduced-motion preferences.
- **Crawler assets** including sitemap, robots.txt, and llms.txt.
- **Prettier, Astro check, Husky, lint-staged, and Commitlint** for consistent local workflow.

> [!NOTE]
> The site works without GitHub API credentials. If no token is configured, it falls back to the curated static project list in `src/components/Projects.astro`.

## Tech Stack

| Area            | Tools                                                 |
| --------------- | ----------------------------------------------------- |
| Framework       | Astro 7                                               |
| UI              | Astro components, Tailwind CSS                        |
| Motion          | CSS transitions and small inline scripts              |
| Language        | TypeScript                                            |
| Package manager | pnpm                                                  |
| Quality         | Astro check, Prettier, Husky, lint-staged, Commitlint |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 22.24.0 (see `.node-version`)
- [pnpm](https://pnpm.io/installation) 11.5.2
- Git

### Local Setup

Clone the repository and install dependencies:

```bash
git clone https://github.com/mikeldev0/mikeldev.com.git
cd mikeldev.com
pnpm install --frozen-lockfile
```

Start the development server:

```bash
pnpm dev
```

Open `http://localhost:4321` in your browser.

> [!TIP]
> If Vite reports an outdated optimized dependency during development, restart the server with `pnpm dev --force` to rebuild the local dependency cache.

## Environment Variables

Use [`.env.example`](./.env.example) as a reference. The portfolio runs without credentials. Set only the values you need in a local `.env` file and keep secrets out of version control.

- Set `ENABLE_HOLIDAY_EFFECTS=false` to disable seasonal snow and avatar effects.
- Set `GITHUB_TOKEN` to load pinned repositories. Only override `GITHUB_URL` for a trusted GraphQL endpoint that can receive the token.
- Contact delivery uses `RESEND_API_KEY`, `RESEND_FROM_EMAIL` and `CONTACT_EMAIL_TO`. Use a verified sender. Configure secrets on the Worker for production. The automated tests do not send email. Local preview can copy development secrets to `dist/server/.dev.vars`. Keep that file private when sharing build artifacts.

Holiday snow is enabled from December 1 to January 7 and is disabled automatically when the visitor prefers reduced motion.

## Project Structure

```text
.
├── public/                 Static assets, locale files, favicon, profile image
├── src/
│   ├── components/         Astro UI components
│   ├── icons/              Local Astro icon components
│   ├── layouts/            Shared document layout and SEO metadata
│   ├── lib/                Environment and holiday helpers
│   └── pages/              Astro routes
├── PRODUCT.md              Product and design context for the portfolio
├── astro.config.mjs        Astro, Tailwind, and image configuration
└── package.json            Scripts, dependencies, and local hooks
```

## Scripts

| Command             | Description                                        |
| ------------------- | -------------------------------------------------- |
| `pnpm dev`          | Start the Astro development server.                |
| `pnpm test`         | Run the Node test suite.                           |
| `pnpm build`        | Run tests, Astro diagnostics and the Worker build. |
| `pnpm preview`      | Preview the production build locally.              |
| `pnpm format`       | Format the codebase with Prettier.                 |
| `pnpm format:check` | Check formatting without writing changes.          |
| `pnpm check`        | Run Astro diagnostics.                             |

## Quality Workflow

Local hooks are configured through Husky:

- `pre-commit` runs `pnpm lint-staged` and formats staged files.
- `commit-msg` enforces Conventional Commits.
- `pre-push` runs `pnpm build`.

Before pushing manually, this is the expected verification path:

```bash
pnpm format:check
pnpm build
```

> [!IMPORTANT]
> Use `pnpm` for package management and scripts in this repository. Mixing package managers can create lockfile and dependency resolution drift.

After building, start `pnpm preview` and use the printed local URL to verify the running site in another terminal. For example, if it listens on port 4321, run `BASE_URL=http://localhost:4321 pnpm verify:agents`. Omitting `BASE_URL` targets production.

## CV downloads

One-page Swiss-market PDFs in `public/cvs/`. The homepage CV button uses the full-stack file for the selected language:

- [English](./public/cvs/mikel-echeverria-cv-en-fullstack.pdf)
- [Spanish](./public/cvs/mikel-echeverria-cv-es-fullstack.pdf)
- [Swiss Standard German](./public/cvs/mikel-echeverria-cv-de-fullstack.pdf)
- [Swiss French](./public/cvs/mikel-echeverria-cv-fr-fullstack.pdf)
- [Swiss Italian](./public/cvs/mikel-echeverria-cv-it-fullstack.pdf)

Also published, without a separate homepage button. Both English filenames serve the same current one-page CV, so older links to the software-developer file still resolve:

- [English, same current CV](./public/cvs/mikel-echeverria-cv-en-software-developer.pdf)
- [Spanish, alternate full-stack layout](./public/cvs/mikel-echeverria-cv-es-fullstack-alt.pdf)
- [German, backend engineer](./public/cvs/mikel-echeverria-cv-de-backend-engineer.pdf)
- [French, backend engineer](./public/cvs/mikel-echeverria-cv-fr-backend-engineer.pdf)
- [Rumantsch Grischun, full-stack](./public/cvs/mikel-echeverria-cv-rm-fullstack.pdf)
