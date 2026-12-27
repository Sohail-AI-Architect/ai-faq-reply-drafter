# AI Workers Demo — AI Code Review & FAQ Reply Drafter

![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-Qwen--3.6--27B-F55036?logo=groq&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)
![CI](https://github.com/Sohail-AI-Architect/ai-faq-reply-drafter/actions/workflows/ci.yml/badge.svg)

Two working AI tools built with Next.js 14 (App Router), TypeScript, Tailwind CSS, and Groq — interactive products, not static code samples. API keys stay server-side in Next.js API routes.

## Try the demo

Use a short public FAQ, review the draft and compare the second mode with a small synthetic code change. Keep client material out of sample prompts.

[Open the demo](https://ai-faq-reply-drafter.vercel.app) · [Inspect CI runs](https://github.com/Sohail-AI-Architect/ai-faq-reply-drafter/actions)

## The Problem

- **Support teams** spend 3–5 minutes per ticket rewriting known FAQ answers into professional replies.
- **Developers** wait on manual code review or paste sensitive snippets into random tools, losing structure and speed.

## The Solution

1. **Code Review Assistant (`/`)** — paste a code snippet and get an instant AI review covering bugs, security, performance, quality, and a refactored version of the code. Results render in a split panel with filter tabs, copy, and Markdown export.
2. **FAQ Reply Drafter (`/draft`)** — paste a customer question; the app matches it against a curated FAQ knowledge base (10 entries, keyword matcher in `src/lib/faq-data.ts`), passes the top 3 matches to Groq `qwen/qwen3.8-27b`, and returns a professional reply with copy-to-clipboard. If no FAQ matches, it returns a safe fallback draft.

## Measurable Outcome

**Cuts average ticket response draft time from ~4 minutes to ~5 seconds per ticket** — support agents review and send instead of writing from scratch.

## Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser UI (client components)"]
        CR["Code Review UI<br/>/ (src/app/page.tsx)"]
        FD["FAQ Reply Drafter UI<br/>/draft (src/app/draft/page.tsx)"]
    end

    subgraph API["Next.js API routes (server-side)"]
        RV["POST /api/review<br/>src/app/api/review/route.ts"]
        DR["POST /api/draft-reply<br/>src/app/api/draft-reply/route.ts"]
        TG["GET /api/test-groq<br/>diagnostic endpoint"]
    end

    FAQ["FAQ knowledge base + matcher<br/>src/lib/faq-data.ts<br/>findRelevantFAQs()"]
    GROQ["Groq API<br/>model: qwen/qwen3.8-27b"]
    OUT1["Structured JSON review<br/>bugs / security / performance / quality / suggestedCode"]
    OUT2["Drafted support reply<br/>+ faqsUsed + categories"]
    FB["Fallback draft<br/>(no FAQ match)"]

    CR -->|fetch| RV
    FD -->|fetch| DR
    RV --> GROQ
    DR --> FAQ
    FAQ -->|top 3 matches| GROQ
    DR -->|0 matches| FB
    GROQ --> OUT1
    GROQ --> OUT2
    TG -.->|diagnostics| GROQ
```

## Preserved Behavior

### Code Review (`/` → `POST /api/review`)

- Validates `code` (required string, max 10,000 characters) and optional `language`.
- Calls Groq `qwen/qwen3.8-27b` with a strict JSON prompt, strips `<think>` blocks, and parses `{ bugs, security, performance, quality, suggestedCode }`.
- Retries once if the first response is empty or invalid; returns a structured fallback finding if parsing still fails.
- Client renders findings in tabs (`All Insights`, `Bugs`, `Security`, `Refactored Code`), supports copy and Markdown export.

### FAQ Reply Drafter (`/draft` → `POST /api/draft-reply`)

- Validates `question` (required string, 5–2,000 characters).
- `findRelevantFAQs(question)` scores FAQ keywords and question matches, returning up to 3 entries.
- Sends the matched FAQ context to Groq and returns `{ draft, faqsUsed, categories }`.
- Strips `<think>` blocks; if no FAQ matches, returns the fixed fallback draft with `faqsUsed: 0`.
- Client shows the draft with copy-to-clipboard and reset controls.

### Environment & Security

- Only one runtime variable: `GROQ_API_KEY` (used server-side in the API routes and the local `test-groq.mjs` script).
- **API keys never reach the browser** — all Groq calls happen in Next.js API routes on the server. Never prefix the key with `NEXT_PUBLIC_`.
- **Diagnostics:** `GET /api/test-groq` and `test-groq.mjs` are development/diagnostic helpers for checking Groq connectivity. `/api/test-groq` is unauthenticated and calls Groq with the server key, so treat it as a dev-only endpoint and protect or remove it before exposing a production deployment.

## Screenshots

### Code Review Assistant (`/`)

![Code Review Assistant desktop](./docs/screenshots/code-review-desktop.png)

<p align="center">
  <img src="./docs/screenshots/code-review-mobile.png" alt="Code Review Assistant mobile" width="320" />
</p>

### FAQ Reply Drafter (`/draft`)

![FAQ Reply Drafter desktop](./docs/screenshots/faq-draft-desktop.png)

<p align="center">
  <img src="./docs/screenshots/faq-draft-mobile.png" alt="FAQ Reply Drafter mobile" width="320" />
</p>

Drafted reply from a live Groq response (`3 FAQs used`):

<p align="center">
  <img src="./docs/screenshots/faq-draft-success.png" alt="FAQ Reply Drafter successful drafted reply" width="320" />
</p>

## Tech Stack

- **Next.js 14.2** (App Router) — API routes keep the Groq API key server-side
- **TypeScript** (strict) — type safety throughout
- **Tailwind CSS** — responsive, minimal UI
- **Groq SDK** — fast inference via `qwen/qwen3.8-27b`
- **lucide-react** — icon system

<details>
<summary>Blank configuration checklist</summary>

Copy only the settings you need into local environment files. Keep credentials outside Git.

| Template | Variable | Local value |
| --- | --- | --- |
| [.env.example](.env.example) | `GROQ_API_KEY` | |

</details>

## Setup

### Prerequisites

- Node.js 18+
- A Groq API key from [console.groq.com](https://console.groq.com)

### 1. Install dependencies

```bash
npm ci
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and add your Groq API key:

```bash
# .env.local
GROQ_API_KEY=your_groq_api_key_here
```

`.env*` files are git-ignored; only `.env.example` (with a placeholder) is tracked.

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the Code Review Assistant, or [http://localhost:3000/draft](http://localhost:3000/draft) for the FAQ Reply Drafter.

Production build:

```bash
npm run build
npm run start
```

## API Examples

```bash
# Code review
curl -X POST http://localhost:3000/api/review \
  -H "Content-Type: application/json" \
  -d '{"code":"function add(a, b) { return a - b; }","language":"JavaScript"}'

# FAQ reply draft
curl -X POST http://localhost:3000/api/draft-reply \
  -H "Content-Type: application/json" \
  -d '{"question":"How do I reset my password?"}'

# Groq connectivity diagnostic (dev only)
curl http://localhost:3000/api/test-groq
```

Standalone connectivity check from the project root (reads `GROQ_API_KEY` from `.env.local`):

```bash
node test-groq.mjs
```

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── draft-reply/route.ts   # FAQ drafter API (Groq)
│   │   ├── review/route.ts        # Code review API (Groq)
│   │   └── test-groq/route.ts     # Groq diagnostic endpoint
│   ├── draft/page.tsx             # FAQ Reply Drafter UI
│   ├── globals.css                # Tailwind base + custom utilities
│   ├── layout.tsx                 # Root layout + fonts + metadata
│   └── page.tsx                   # Code Review UI
└── lib/
    └── faq-data.ts                # FAQ knowledge base + matcher
test-groq.mjs                      # Standalone Groq connectivity script
docs/screenshots/                  # README screenshots
```

## Quality / CI

GitHub Actions CI (`.github/workflows/ci.yml`) runs on push/PR to `main`/`master`:

- `npm ci`
- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- Encoding/hygiene sanity check (required files present/non-empty, UTF-8/no BOM/no NUL/no `U+FFFD`, LF endings for tracked text files, no tracked `.env`/`.env.local`, no obvious secret patterns)

## Notes

- `npm run build` works without `GROQ_API_KEY` because Groq clients are created lazily per request; API routes return a clear configuration error when the key is missing.
- Domain logic, API routes, FAQ data, and UI behavior are preserved; this Phase-2 upgrade focuses on hygiene, documentation, screenshots, and CI.

## License

MIT — see [LICENSE](./LICENSE).
