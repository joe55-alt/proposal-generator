# ProposalAI

An AI-powered client proposal generator. Fill in a short form with the client name, project type, budget, and description — Claude writes a full professional proposal in seconds.

## What it generates

Each proposal includes:
- **Executive Summary** — a sharp overview tailored to the client
- **Scope of Work** — 4–5 concrete deliverables
- **Timeline & Milestones** — phased breakdown matching the selected timeline
- **Investment** — a specific price within the chosen budget range
- **Why Choose Us** — confidence-building differentiators
- **Next Steps** — numbered action items to close the deal

From the result screen you can copy the proposal as Markdown or download it as a formatted PDF.

## Tech stack

- **Backend:** Node.js + Express
- **AI:** Anthropic Claude (claude-sonnet-4-6) via the official SDK
- **Frontend:** Vanilla HTML, CSS, JavaScript — no framework
- **PDF export:** html2pdf.js (CDN)

## Local setup

```bash
# 1. Install dependencies
npm install

# 2. Create your .env file
cp .env.example .env

# 3. Add your Anthropic API key to .env
#    ANTHROPIC_API_KEY=sk-ant-...

# 4. Start the server
npm start

# 5. Open http://localhost:3000
```

## Replit deployment

1. Import this repo into Replit (or upload the files).
2. Open **Secrets** (the lock icon in the sidebar).
3. Add a secret: key = `ANTHROPIC_API_KEY`, value = your key from [console.anthropic.com](https://console.anthropic.com).
4. Click **Run** — Replit uses `.replit` to execute `npm start` automatically.
5. Your app will be live at the Replit-provided URL.

> The server binds to `0.0.0.0` and reads `PORT` from the environment, which is what Replit requires.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key |
| `PORT` | No | Port to listen on (default: 3000) |

## Project structure

```
proposal-generator/
├── server.js          # Express server + Claude API integration
├── public/
│   ├── index.html     # Single-page UI
│   ├── style.css      # Dark theme with coral accents
│   └── app.js         # Form handling, fetch, markdown render, PDF
├── .replit            # Replit run config
├── replit.nix         # Replit Nix environment (Node 20)
├── .env.example       # Environment variable template
└── package.json
```
