"use client";

import { useState } from "react";
import clsx from "clsx";
import type { Presets } from "@/lib/prompts";

interface PromptEditorProps {
  value: string;
  onChange: (value: string) => void;
  presets: Presets;
}

export default function PromptEditor({
  value,
  onChange,
  presets,
}: PromptEditorProps) {
  const [activePreset, setActivePreset] = useState<string>(
    Object.keys(presets)[0] ?? "",
  );

  const selectPreset = (name: string) => {
    setActivePreset(name);
    onChange(presets[name]);
  };

  const handleTextChange = (text: string) => {
    setActivePreset("");
    onChange(text);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2 flex-wrap">
        {Object.keys(presets).map((name) => (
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
        rows={10}
        className="w-full px-4 py-3 bg-slate-800/60 border border-slate-700/50 rounded-xl text-sm text-slate-300 placeholder-slate-500 focus:outline-none focus:border-blue-500/70 focus:ring-1 focus:ring-blue-500/20 transition-all resize-none leading-relaxed"
        placeholder="Enter your custom prompt..."
      />
    </div>
  );
}
