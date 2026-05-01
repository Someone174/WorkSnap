# WorkSnap

Paste your time log, get a polished client work report in seconds.

WorkSnap is a free, browser-based tool for freelancers who track time in spreadsheets, Toggl CSV exports, or plain text. Paste your raw entries, fill in a few fields, and instantly get a clean, grouped, client-ready work summary — with total hours and total cost.

## What it does

- Parses raw time log text in any common format: CSV, tab-separated, `HH:MM`, decimal hours, various date styles
- Groups entries by task name
- Calculates total hours and optional total cost (if you provide your hourly rate)
- Outputs a formatted report in three formats: visual preview, plain text (for email), and HTML (for styled email)
- One-click copy to clipboard for either format
- No account required, no data sent to any server — runs entirely in your browser

## Supported time log formats

Each row must contain a date, a task description, and hours. Separator can be comma or tab.

```
2026-04-01, Client kickoff call, 1:30
2026-04-03, Wireframes, 3.5h
04/07/2026	Responsive layout	4
April 10 2026, Final review, 1:15
```

Supported date styles: `YYYY-MM-DD`, `MM/DD/YYYY`, `Month D YYYY`, `DD-MM-YYYY`
Supported hour styles: `1:30` (HH:MM), `1.5`, `1.5h`, `1h 30m` (decimal or colon notation)

Header rows (lines starting with "Date", "Task", "Hours", etc.) are automatically skipped.

## Running locally

No environment variables are required.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploying to Vercel

1. Push this folder to a GitHub repository
2. Import the repo in [Vercel](https://vercel.com)
3. Deploy — no environment variables needed

## Environment variables

None required. WorkSnap has no backend, no database, and no external API calls.

## Tech stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Deployed on Vercel free tier
