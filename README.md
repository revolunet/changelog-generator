# Changelog Generator

AI-powered tool to generate human-friendly changelogs from GitHub commit history.

## Features

- **Repo selection:** fuzzy autocomplete with multi-select, sourced from configured GitHub orgs (results cached 5 min)
- **Date range:** slider defaulting to the last 30 days (1 day – 1 year)
- **Prompt presets:** defined as individual `.md` files in `src/data/prompts/` — add, edit, or remove presets without touching TypeScript; freely editable in the UI before generating
- **Language:** output in 🇬🇧 English or 🇫🇷 Français via flag buttons
- **Streaming output:** changelog streamed and rendered as markdown in real time
- **Copy button:** copies the generated markdown to clipboard

## Setup

```bash
npm install
cp .env.example .env.local
# fill in the required env vars
npm run dev
```

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GITHUB_TOKEN` | Yes | GitHub personal access token (`public_repo` scope) |
| `ALLOWED_GITHUB_ORGS` | Yes | Comma-separated list of GitHub org names |
| `OPENAI_API_BASE_URL` | No | Base URL of OpenAI-compatible endpoint (defaults to `https://api.openai.com/v1`) |
| `OPENAI_API_KEY` | Yes | API key for the LLM endpoint |
| `OPENAI_MODEL` | No | Model name (defaults to `gpt-4o`) |

## Tech Stack

- **Next.js** (App Router) with TypeScript
- **Vercel AI SDK** for streaming LLM responses
- **Tailwind CSS** for styling
