import { getPrompts } from "@/lib/prompts";
import ChangelogClient from "@/components/ChangelogClient";

export default function Home() {
  const presets = getPrompts();
  const defaultPrompt = Object.values(presets)[0] ?? "";

  return <ChangelogClient presets={presets} defaultPrompt={defaultPrompt} />;
}
