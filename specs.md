# changelog-generator

Interface to generate human-friendly changelogs from commits history

## Specifications

A slick minimalist user interface that can generate changelogs for given repositories. Blue tones color scheme.

The changelog is generated with an LLM using an OpenAI API-compatible endpoint via the Vercel AI SDK.

---

## User Interface

- **Repo selection:** fuzzy autocomplete (multi-select) sourced from `/api/repos`
- **Prompt selection:** user picks from presets loaded from `src/data/prompts/` (one `.md` file per preset), then can freely edit before submitting. Presets are loaded server-side at request time — the filename (without extension, kebab-case converted to Title Case) becomes the preset name. Default presets:
  - *User-oriented changelog* — plain language, focuses on impact and new features
  - *Technical changelog* — precise, developer-focused, references files/functions when relevant
  - *Fun changelog* — casual and entertaining tone
- **Date range:** a slider defaulting to the last 30 days. Minimum 1 day, maximum 1 year. The selected range is displayed as human-readable dates (e.g. "Feb 17 – Mar 19, 2026").
- **Language selector:** flag buttons to choose output language — 🇬🇧 English (default) or 🇫🇷 Français; the selected language is passed to the API and injected as an instruction into the LLM prompt
- **Generate button:** disabled while processing
- **Output:** smooth spinner during generation; changelog streamed and rendered as markdown once available
- **Copy button:** copies the generated markdown to clipboard

---

## API

### `GET /api/repos`

Returns a flat list of `org/repo` slugs for all repositories in the configured orgs.

**Query params:** `q` (optional) — filter string for fuzzy search server-side (used by the autocomplete)

**Response:**
```json
{
  "repos": ["my-org/repo-a", "my-org/repo-b"]
}
```

Fetches all public repos for each org in `ALLOWED_GITHUB_ORGS` via the GitHub API. Paginates automatically (handles orgs with >100 repos). Only returns repos with a `pushed_at` date within the last **180 days** — pagination stops early once a page contains any repo older than that cutoff (API results are sorted by `updated` descending). Results are sorted alphabetically. The aggregated result is cached in memory for **5 minutes** to avoid redundant GitHub API calls.

---

### `POST /api/generate`

Fetches commits for the given repos and date range, then streams a changelog from the LLM.

**Request body:**
```json
{
  "repos": ["my-org/repo-a", "my-org/repo-b"],
  "prompt": "Generate a user-friendly changelog...",
  "since": "2026-02-17T00:00:00Z",
  "until": "2026-03-19T23:59:59Z",
  "language": "en"
}
```

**Response:** streamed text (using Vercel AI SDK `streamText`)

**Behavior:**
- Fetches commits for each repo in parallel via GitHub API (`GET /repos/{owner}/{repo}/commits?since=&until=`)
- Aggregates all commits into a single list, sorted chronologically, labeled with their repo
- Truncates to a maximum of **300 commits** (most recent first) before sending to the LLM to stay within context limits
- Returns a streaming response; the client renders markdown progressively

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GITHUB_TOKEN` | Yes | GitHub personal access token (read-only, `public_repo` scope) |
| `ALLOWED_GITHUB_ORGS` | Yes | Comma-separated list of GitHub org names (e.g. `my-org,another-org`) |
| `OPENAI_BASE_URL` | Yes | Base URL of the OpenAI-compatible LLM endpoint |
| `OPENAI_API_KEY` | Yes | API key for the LLM endpoint |
| `LLM_MODEL` | Yes | Model name to use (e.g. `gpt-4o`, `mistral-large`) |

---

## Tech Requirements

- **Framework:** Next.js (App Router) with TypeScript
- **LLM integration:** Vercel AI SDK (`ai` package) — use `streamText` with the `openai` provider pointed at `OPENAI_BASE_URL`
- **GitHub API:** native `fetch` calls with `Authorization: Bearer ${GITHUB_TOKEN}`
- **UI components:** keep dependencies minimal; shadcn/ui or plain Tailwind CSS
- **No database:** stateless — no persistence, no auth

---

## Constraints & Edge Cases

- Only public GitHub repositories are supported
- If a repo returns no commits in the selected range, it is silently excluded from the context (not an error)
- If all repos return no commits, return a user-visible error message instead of calling the LLM
- GitHub API rate limit: 5 000 requests/hour with a token — no extra throttling needed at MVP scale
- The LLM prompt must include the commit list and the user's custom prompt; the system prompt should instruct the model to output clean markdown
