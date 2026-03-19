import fs from "fs";
import path from "path";

export type Presets = Record<string, string>;

export function getPrompts(): Presets {
  const dir = path.join(process.cwd(), "src/data/prompts");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));

  const presets: Presets = {};
  for (const file of files) {
    const name = file
      .replace(/\.md$/, "")
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const body = fs.readFileSync(path.join(dir, file), "utf-8").trim();
    if (body) {
      presets[name.replace(/^\d+\s*/, "")] = body;
    }
  }

  return presets;
}
