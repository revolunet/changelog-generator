"use client";

import { useState } from "react";
import clsx from "clsx";

const PRESETS: Record<string, string> = {
  "User-oriented": `Generate a user-friendly changelog for the following repositories based on the provided git commits. Focus on features, improvements, and bug fixes that matter to end users. Use clear, friendly, non-technical language. Group changes by category (✨ New Features, 🔧 Improvements, 🐛 Bug Fixes). Omit internal refactoring and minor chores. Format as well-structured markdown. Use french language.`,
  Technical: `Generate a detailed technical changelog for the following repositories based on the provided git commits. Include all changes grouped by type: Features, Bug Fixes, Performance, Refactoring, Dependencies, Breaking Changes. Include relevant commit hashes where applicable. Be comprehensive and precise. Format as markdown. Use french language.`,
  Fun: `Generate a fun and entertaining changelog for the following repositories based on the provided git commits. Use humor, creative descriptions, and personality while still being informative. Make it engaging and memorable — imagine writing for a developer newsletter. Format as markdown. Use french language.`,
};

interface PromptEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export default function PromptEditor({ value, onChange }: PromptEditorProps) {
  const [activePreset, setActivePreset] = useState<string>("User-oriented");

  const selectPreset = (name: string) => {
    setActivePreset(name);
    onChange(PRESETS[name]);
  };

  const handleTextChange = (text: string) => {
    setActivePreset("");
    onChange(text);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2 flex-wrap">
        {Object.keys(PRESETS).map((name) => (
          <button
            key={name}
            onClick={() => selectPreset(name)}
            className={clsx(
              "px-3.5 py-1.5 text-sm rounded-lg border transition-all duration-150 font-medium",
              activePreset === name
                ? "bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-500/20"
                : "bg-slate-800/60 border-slate-700/50 text-slate-400 hover:text-white hover:border-slate-600 hover:bg-slate-800",
            )}
          >
            {name}
          </button>
        ))}
      </div>
      <textarea
        value={value}
        onChange={(e) => handleTextChange(e.target.value)}
        rows={4}
        className="w-full px-4 py-3 bg-slate-800/60 border border-slate-700/50 rounded-xl text-sm text-slate-300 placeholder-slate-500 focus:outline-none focus:border-blue-500/70 focus:ring-1 focus:ring-blue-500/20 transition-all resize-none leading-relaxed"
        placeholder="Enter your custom prompt..."
      />
    </div>
  );
}
