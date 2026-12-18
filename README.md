# 🔮 PromptForge — AI Prompt Builder, Scorer & Optimizer

**Weak prompt in. Strong prompt out.**

PromptForge turns vague prompts into strong ones for ChatGPT, Claude and Gemini. Build a prompt with guided fields, see a live score, fix a weak prompt in one click, or A/B compare two versions — all in your browser.

## 🌐 Live demo

https://promptforge-dilawars-projects-825d5766.vercel.app/

## ✨ Features

- **Guided builder** — role, task, context, output format, tone, rules and an example, assembled into a clean ready-to-paste prompt
- **Live 6-dimension score** — clarity, context, output format, rules & limits, role & tone, reasoning & examples, each with a fix tip
- **Fix my prompt** — paste any weak prompt and get an optimized version with the missing pieces added automatically (score jump shown)
- **A/B compare** — two prompts side by side, winner highlighted
- **6 templates** — Code Review, Learn Anything, Marketing Copy, Data Analyst, Business Plan, Email Writer
- **Token estimate**, word/character counts, copy, download as Markdown, saved prompt library (localStorage)
- **Model tips** for ChatGPT, Claude and Gemini
- 100% client-side — no sign-up, no API keys, nothing uploaded

## 🛠️ Tech stack

- Next.js 14 (App Router) + React 18
- TypeScript
- Tailwind CSS
- Custom prompt-scoring heuristic engine (`lib/prompt.ts`), unit-tested

## 🚀 Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000

## 👤 Author

Built by **Dilawar Ayaz** — Full Stack Developer (Next.js, TypeScript, Node.js).
Tool #48 in a daily build-in-public series.
