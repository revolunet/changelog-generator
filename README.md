# Changelog Generator

AI-powered tool to generate human-friendly changelogs from GitHub commit history.

![](./screenshot.png)

## Features

- **Repo selection:** fuzzy autocomplete with multi-select, sourced from configured GitHub orgs; only repos pushed to within the last 180 days are returned (results cached 5 min)
- **Date range:** slider defaulting to the last 30 days (1 day – 1 year)
- **Prompt presets:** defined as individual `.md` files in `src/data/prompts/` — add, edit, or remove presets without touching TypeScript; freely editable in the UI before generating. Built-in presets:
  - _User-oriented_ — plain language, focuses on impact and new features
  - _Technical_ — grouped by type (Features, Bug Fixes, Security, etc.), includes commit hashes
  - _Fun_ — creative and memorable, written for a developer newsletter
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

### Pre-commit hook (secrets scanning)

This project uses [talisman](https://github.com/thoughtworks/talisman) to prevent accidental commits of secrets. The hook is configured automatically by `npm install` via the `prepare` script.

Install talisman once per machine to enable scanning:

```bash
curl --silent https://raw.githubusercontent.com/thoughtworks/talisman/main/global_install_scripts/install.bash | bash -s -- pre-commit
```

The hook warns (but does not block) if talisman is not installed.

## Environment Variables

| Variable              | Required | Description                                                                      |
| --------------------- | -------- | -------------------------------------------------------------------------------- |
| `GITHUB_TOKEN`        | Yes      | GitHub personal access token (`public_repo` scope)                               |
| `ALLOWED_GITHUB_ORGS` | Yes      | Comma-separated list of GitHub org names                                         |
| `OPENAI_API_BASE_URL` | No       | Base URL of OpenAI-compatible endpoint (defaults to `https://api.openai.com/v1`) |
| `OPENAI_API_KEY`      | Yes      | API key for the LLM endpoint                                                     |
| `OPENAI_MODEL`        | No       | Model name (defaults to `gpt-4o`)                                                |

## CI

A GitHub Actions workflow (`.github/workflows/build.yml`) runs `npm ci && npm run build` on every push to verify the app builds successfully.
