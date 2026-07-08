# Hey It’s Me

**Your AI proxy for calls, check-ins, errands, and follow-ups.**
It reaches out on your behalf, clearly identifies itself, and sends you the summary.

> **Never impersonates. Always represents.**

Hey It’s Me is an AI proxy that can call, message, follow up, and summarize on behalf of a
real person — while **always clearly disclosing that it is an AI assistant** representing that
person. It never pretends to secretly be you.

This repository is the **investor-demo MVP**: a polished, fully interactive prototype built with
mock data and simulated call/message flows. No real phone/WhatsApp calls are placed.

---

## ✨ What’s inside

| Area | Description |
| --- | --- |
| **Landing** | Marketing page explaining the product, safety gate, and pricing. |
| **Onboarding** | 5-step wizard: proxy identity → safety → contacts → first rule → done. |
| **Dashboard** | Proxy status, Wellness Gate, today’s outreach, summaries, action items, escalations. |
| **My People** | Contacts sorted into relationship circles, with consent + do-not-contact controls. |
| **Outreach Planner** | Create/manage outreach rules (frequency, approval, pause-if-unconfirmed, etc.). |
| **Call Room** | Simulated call/message with live disclosure, transcript, and generated summary. |
| **Summaries** | Conversation summaries with mood, key points, action items, transcript. |
| **Safety** | Wellness Gate / Dead Man switch, trusted safety circle, escalations. |
| **Settings** | Proxy identity, Trust & Disclosure, agent system prompt, integrations, data. |
| **Pricing** | Placeholder tiers (Free, Personal, Family, Pro, Business). |

### Core principle
The AI **must never impersonate**. Every outreach opens with a clear disclosure such as:

> “Hey, this is Mahmood’s AI assistant calling on his behalf. He asked me to check in and send him
> a short summary. Is now okay?”

### The Safety Gate
If you haven’t checked in, the agent stops acting like life is normal:
- **Normal Mode** — approved outreach continues.
- **Paused Mode** — non-essential outreach pauses.
- **Safety Escalation Mode** — only trusted safety contacts are reached, cautiously.

---

## 🧱 Stack

- **Next.js 14** (App Router) + **React 18** + **TypeScript**
- **Tailwind CSS** (bright, futuristic, trustworthy design)
- **Static export** so it deploys on **GitHub Pages** (and Vercel)
- **Mock data + simulated adapters** — runs with zero backend
- Optional **Supabase** schema (`/supabase/schema.sql`) and **OpenAI** adapter, disabled unless
  env vars are present

### Adapters (all stubbed for the MVP)
`lib/adapters/` — `phoneAdapter`, `whatsappAdapter`, `smsAdapter`, `emailAdapter`, `aiAdapter`.
They simulate behavior and return mock results, so real integrations can be dropped in later.

### Engines
- `lib/safetyEngine.ts` — `canRunOutreach(user, contact, rule, wellness)` gate.
- `lib/outreachEngine.ts` — `simulateConversation(user, contact, rule)` deterministic transcripts.
- `lib/summaryEngine.ts` — summary formatting.
- `lib/agentPrompt.ts` — the AI proxy system prompt (Never impersonate. Always represent.).

---

## 🚀 Getting started

```bash
npm install
npm run dev
# open http://localhost:3000
```

Build the static site:

```bash
npm run build      # outputs to ./out
```

---

## 🌐 Deploy to GitHub Pages

1. Push to the `main` branch of `https://github.com/BeatViral/hey-its-me`.
2. In the repo, go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) builds with
   `NEXT_PUBLIC_BASE_PATH=/hey-its-me` and publishes `./out`.
4. Site goes live at **https://beatviral.github.io/hey-its-me/**.

> For a Vercel deploy or custom domain, remove/blank `NEXT_PUBLIC_BASE_PATH`.

---

## 🔌 Enabling real services later

Set these env vars to progressively enable integrations (all optional):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
OPENAI_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_MESSAGING_SID=
WHATSAPP_TOKEN=
WHATSAPP_PHONE_ID=
EMAIL_API_KEY=
```

Run `supabase/schema.sql` in the Supabase SQL editor to provision the database.

---

## ⚖️ Compliance

- Your proxy must disclose that it is AI.
- Do not use this app to impersonate someone.
- Do not contact people who have opted out.
- For real phone or WhatsApp integrations, **call recording and consent laws may apply**.

---

*Demo MVP — data is stored locally in your browser. Never impersonates. Always represents.*
