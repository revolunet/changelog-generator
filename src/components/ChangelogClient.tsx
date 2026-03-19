"use client";

import { useState } from "react";
import { useCompletion } from "ai/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import clsx from "clsx";
import RepoSelector from "@/components/RepoSelector";
import PromptEditor from "@/components/PromptEditor";
import DateRangeSlider from "@/components/DateRangeSlider";
import type { Presets } from "@/lib/prompts";

type Language = "en" | "fr";

const LANGUAGES: { code: Language; flag: string; label: string }[] = [
  { code: "fr", flag: "🇫🇷", label: "Français" },
  { code: "en", flag: "🇬🇧", label: "English" },
];

interface ChangelogClientProps {
  presets: Presets;
  defaultPrompt: string;
}

export default function ChangelogClient({
  presets,
  defaultPrompt,
}: ChangelogClientProps) {
  const [selectedRepos, setSelectedRepos] = useState<string[]>([]);
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [days, setDays] = useState(30);
  const [language, setLanguage] = useState<Language>(
    (LANGUAGES.length && LANGUAGES[0].code) || "en",
  );

  const { complete, completion, isLoading, error, setCompletion } =
    useCompletion({
      api: "/api/generate",
    });

  const handleGenerate = () => {
    if (selectedRepos.length === 0 || isLoading) return;
    setCompletion("");
    complete("", {
      body: {
        repos: selectedRepos,
        days,
        customPrompt: prompt,
        language,
      },
    });
  };

  const canGenerate = selectedRepos.length > 0 && !isLoading;
  const showOutput = isLoading || !!completion || !!error;

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-[#060d1f] to-slate-950 p-5 md:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <header className="text-center py-8 space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            Changelog{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-600">
              Generator
            </span>
          </h1>
          <p className="text-slate-400 text-base md:text-lg max-w-md mx-auto">
            Generate Human-friendly changelogs
          </p>
        </header>

        {/* Settings card */}
        <div className="bg-slate-900/70 border border-slate-800/60 rounded-2xl shadow-2xl shadow-black/30 divide-y divide-slate-800/50">
          {/* Repositories */}
          <section className="p-6 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-blue-900/50 border border-blue-800/50 flex items-center justify-center text-blue-400 text-xs font-bold">
                1
              </div>
              <label className="text-sm font-semibold text-slate-200 tracking-wide">
                Select repositories
              </label>
            </div>
            <RepoSelector
              selected={selectedRepos}
              onChange={setSelectedRepos}
            />
          </section>

          {/* Date Range */}
          <section className="p-6 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-blue-900/50 border border-blue-800/50 flex items-center justify-center text-blue-400 text-xs font-bold">
                2
              </div>
              <label className="text-sm font-semibold text-slate-200 tracking-wide">
                Date Range
              </label>
            </div>
            <DateRangeSlider value={days} onChange={setDays} />
          </section>

          {/* Prompt */}
          <section className="p-6 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-blue-900/50 border border-blue-800/50 flex items-center justify-center text-blue-400 text-xs font-bold">
                3
              </div>
              <label className="text-sm font-semibold text-slate-200 tracking-wide">
                Prompt
              </label>
            </div>
            <PromptEditor
              value={prompt}
              onChange={setPrompt}
              presets={presets}
            />
          </section>

          {/* Language */}
          <section className="p-6 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-blue-900/50 border border-blue-800/50 flex items-center justify-center text-blue-400 text-xs font-bold">
                4
              </div>
              <label className="text-sm font-semibold text-slate-200 tracking-wide">
                Language
              </label>
            </div>
            <div className="flex gap-2">
              {LANGUAGES.map(({ code, flag, label }) => (
                <button
                  key={code}
                  onClick={() => setLanguage(code)}
                  className={clsx(
                    "flex items-center gap-2 px-4 py-2 text-sm rounded-lg border transition-all duration-150 font-medium",
                    language === code
                      ? "bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-500/20"
                      : "bg-slate-800/60 border-slate-700/50 text-slate-400 hover:text-white hover:border-slate-600 hover:bg-slate-800",
                  )}
                >
                  <span className="text-base leading-none">{flag}</span>
                  {label}
                </button>
              ))}
            </div>
          </section>

          {/* Generate button */}
          <div className="p-6">
            <button
              onClick={handleGenerate}
              disabled={!canGenerate}
              className={clsx(
                "w-full py-3.5 px-6 rounded-xl font-semibold text-base transition-all duration-200 relative overflow-hidden",
                canGenerate
                  ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 active:scale-[0.99] cursor-pointer"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed",
              )}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2.5">
                  <span className="w-4 h-4 rounded-full border-2 border-blue-300/30 border-t-blue-300 animate-spin" />
                  Generating changelog...
                </span>
              ) : (
                "Generate Changelog"
              )}
            </button>
          </div>
        </div>

        {/* Output */}
        {showOutput && (
          <div className="bg-slate-900/70 border border-slate-800/60 rounded-2xl shadow-2xl shadow-black/30 overflow-hidden">
            {/* Output header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/50">
              <div className="flex items-center gap-2.5">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                </div>
                <span className="text-xs text-slate-500 font-mono">
                  changelog.md
                </span>
              </div>
              {isLoading && (
                <div className="flex items-center gap-1.5 text-xs text-blue-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                  Streaming...
                </div>
              )}
              {!isLoading && completion && (
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(completion);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-300 transition-colors px-2 py-1 rounded hover:bg-slate-800"
                >
                  Copy
                </button>
              )}
            </div>

            {/* Spinner (before content starts) */}
            {isLoading && !completion && (
              <div className="flex flex-col items-center justify-center py-20 gap-5">
                <div className="relative w-14 h-14">
                  <div className="absolute inset-0 rounded-full border-2 border-blue-500/20 border-t-blue-500 animate-spin" />
                  <div
                    className="absolute inset-1 rounded-full border-2 border-blue-400/10 border-b-blue-400 animate-spin"
                    style={{
                      animationDuration: "1.5s",
                      animationDirection: "reverse",
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  </div>
                </div>
                <p className="text-slate-400 text-sm">
                  Fetching commits and generating changelog...
                </p>
              </div>
            )}

            {/* Error state */}
            {error && (
              <div className="m-6 flex items-start gap-3 p-4 bg-red-950/30 border border-red-800/40 rounded-xl">
                <span className="text-red-400 text-lg leading-none mt-0.5">
                  ⚠
                </span>
                <div>
                  <p className="text-red-300 font-medium text-sm">
                    Generation failed
                  </p>
                  <p className="text-red-400/70 text-xs mt-1">
                    {error.message}
                  </p>
                </div>
              </div>
            )}

            {/* Markdown output */}
            {completion && (
              <div className="p-6 md:p-8">
                <div className="prose prose-invert prose-blue max-w-none prose-sm md:prose-base prose-headings:text-white prose-headings:font-bold prose-p:text-slate-300 prose-p:leading-relaxed prose-li:text-slate-300 prose-strong:text-white prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline prose-code:text-blue-300 prose-code:bg-blue-950/50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-code:font-mono prose-pre:bg-slate-800/60 prose-pre:border prose-pre:border-slate-700/50 prose-hr:border-slate-800 prose-blockquote:border-l-blue-600 prose-blockquote:text-slate-400">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {completion}
                  </ReactMarkdown>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
