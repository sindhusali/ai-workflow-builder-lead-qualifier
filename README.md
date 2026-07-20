# Lead Dispatch — AI Sales Lead Qualifier & Auto-Responder

An AI workflow that automates the first triage step of a sales process: an inbound
lead comes in, the app scores and classifies it, and drafts a personalized
follow-up email — all in one step, with no manual write-up required.

Built for **Assignment 2: AI Workflow Builder** (Sales automation).

## What it does

1. **Accepts user input** — an intake form for a raw inbound lead (name, company,
   industry, budget, timeline, and their free-text inquiry).
2. **Processes it with AI** — the message is sent to Groq's Llama model with a
   strict instruction to return structured JSON only.
3. **Performs a decision-making step** — the model scores the lead 0–100,
   classifies it as `Hot` / `Warm` / `Cold`, and picks one concrete next action
   (e.g. "Book a demo this week" vs. "Add to nurture sequence").
4. **Generates a useful output** — a "dispatch ticket" UI showing the score gauge,
   classification stamp, detected buying signals, recommended action, and a
   ready-to-send draft email (copyable, or opens directly in the user's mail client).

## Tech stack

- **Next.js 14** (App Router) — single framework, deploys to Vercel with zero config.
- **Groq API** (`llama-3.3-70b-versatile`, OpenAI-compatible endpoint, **free tier**) —
  called server-side from a Next.js Route Handler so the API key never reaches
  the browser.
- No database — this is a stateless single-request workflow (add persistence
  easily by writing each returned ticket to a DB/Sheet in the API route if you
  want a lead history view).

## Project structure

```
app/
  layout.js              Root layout, fonts, metadata
  globals.css             Design system (colors, type, gauge/ticket styles)
  page.js                 Intake form + dispatch ticket UI (client component)
  api/qualify-lead/route.js   Server route: calls Groq, parses & returns the ticket
```

## Get a free Groq API key

1. Go to https://console.groq.com/keys
2. Sign up (free) and click "Create API Key"
3. Copy the key — you won't be able to see it again

Groq's free tier gives you generous daily rate limits, which is plenty for
demoing and running this assignment.

## Run locally

```bash
npm install
cp .env.example .env.local
# edit .env.local and paste your Groq API key
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

1. Push this folder to a new GitHub repo.
2. Go to https://vercel.com/new and import the repo.
3. In the Vercel project's **Settings → Environment Variables**, add:
   - `GROQ_API_KEY` = your key from https://console.groq.com/keys
4. Deploy. Vercel will detect Next.js automatically — no build config needed.

## Swapping models on Groq

If `llama-3.3-70b-versatile` ever gets deprecated or rate-limited, swap the
`model` field in `app/api/qualify-lead/route.js` for another Groq-hosted model,
e.g. `openai/gpt-oss-120b` or `llama-3.1-8b-instant` (faster, smaller). Check
https://console.groq.com/docs/models for the current list.

## Notes for the submission form

- **Business process automated:** Sales (inbound lead qualification & response drafting).
- **Automation/decision-making step:** AI-driven lead scoring + classification +
  next-action recommendation (not just a single prompt/response).
- **Useful output:** a structured ticket a sales rep can act on immediately, plus
  a ready-to-send email draft.
