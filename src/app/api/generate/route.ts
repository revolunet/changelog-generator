import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

interface Commit {
  sha: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
}

async function fetchCommits(repo: string, days: number): Promise<string> {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  const until = new Date().toISOString();

  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "changelog-generator",
  };

  if (process.env.GITHUB_TOKEN) {
    headers["Authorization"] = `token ${process.env.GITHUB_TOKEN}`;
  }

  console.log(`fetch commits for ${repo} `);
  try {
    const response = await fetch(
      `https://api.github.com/repos/${repo}/commits?since=${since}&until=${until}&per_page=100`,
      { headers },
    );

    if (!response.ok) {
      return `Error fetching commits for ${repo}: HTTP ${response.status}`;
    }

    const commits: Commit[] = await response.json();

    if (!Array.isArray(commits) || commits.length === 0) {
      return `No commits found in the last ${days} days.`;
    }

    return commits
      .map((c) => {
        const firstLine = c.commit.message.split("\n")[0];
        const date = new Date(c.commit.author.date).toLocaleDateString(
          "en-US",
          { month: "short", day: "numeric" },
        );
        return `- [${c.sha.slice(0, 7)}] ${firstLine} (${c.commit.author.name}, ${date})`;
      })
      .join("\n");
  } catch (error) {
    return `Error fetching commits for ${repo}: ${error}`;
  }
}

export async function POST(req: Request) {
  const { repos, days = 30, customPrompt, language = "en" } = await req.json();

  if (!repos || repos.length === 0) {
    return new Response("No repositories selected", { status: 400 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return new Response("OPENAI_API_KEY is not configured", { status: 500 });
  }

  // Fetch commits for all repos in parallel
  const commitsData = await Promise.all(
    repos.map((repo: string) => fetchCommits(repo, days)),
  );

  const context = repos
    .map(
      (repo: string, i: number) =>
        `## Repository: [${repo}](https://github.com/${repo}) \n\n${commitsData[i]}`,
    )
    .join("\n\n---\n\n");

  console.log(`generate changelog text for ${repos.join(",")} `);

  const openai = createOpenAI({
    baseURL: process.env.OPENAI_API_BASE_URL || "https://api.openai.com/v1",
    apiKey: process.env.OPENAI_API_KEY,
  });

  const result = await streamText({
    model: openai(process.env.OPENAI_MODEL || "gpt-4o"),
    messages: [
      {
        role: "user",
        content: `${customPrompt}\n\nIMPORTANT: Write the entire changelog in ${language === "fr" ? "French (français)" : "English"}. Embed GitHub links to references commits and issues. Add a link to [the project commits](https://github.com/[org]/[repo]/commits) at the end. Here are the git commits from the last ${days} days:\n\n${context}`,
      },
    ],
    maxTokens: 4096,
  });
  return result.toDataStreamResponse();
}
