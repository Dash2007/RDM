# District Outreach Intel Engine

A Next.js App Router app for generating district-specific outreach intelligence using the OpenAI Responses API + web search.

## Features

- React + Tailwind polished dashboard UI
- District input + solution input
- **Run live intel**, **Load demo**, and **Check API** actions
- Intel panels: Snapshot, Recent signals, Best angles, Key intel, Contacts + 3-email sequence, Sources
- Local search history via `localStorage`
- Loading and error states
- Automatic demo fallback mode when live API calls fail
- Strict JSON contract from backend

## 1) Prerequisites

- Node.js 18+ (Node.js 20 recommended)
- npm 9+

## 2) Install

```bash
npm install
```

## 3) Configure environment

Create a `.env.local` file in the project root (`/workspace/RDM/.env.local`) and paste your API key:

```bash
OPENAI_API_KEY=your_real_openai_key_here
```

> Paste `OPENAI_API_KEY` in `.env.local` at the repository root, next to `package.json`.

## 4) Run locally

```bash
npm run dev
```

Then open: `http://localhost:3000`

## 5) API endpoints

- `POST /api/district-intel`
  - body: `{ "district": "...", "solution": "..." }`
  - returns strict JSON:
    - `districtName`
    - `location`
    - `enrollment`
    - `enrollmentSource`
    - `executiveSummary`
    - `signals`
    - `bestAngles`
    - `keyIntel`
    - `contacts`
    - `sources`
- `GET /api/district-intel/health`
  - key/config health check

## Notes on accuracy

The backend prompt explicitly instructs the model to:

- avoid guessing enrollment
- prioritize official district sources, strategic plans, board docs, state report cards, and reputable local news
- provide source-based output with citations in the `sources` array

