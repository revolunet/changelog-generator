"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChangelogOutputProps {
  content: string;
  isLoading: boolean;
}

export default function ChangelogOutput({
  content,
  isLoading,
}: ChangelogOutputProps) {
  const [copied, setCopied] = useState(false);

  if (!content && !isLoading) return null;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-2">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
          Changelog
        </h2>
        {content && !isLoading && (
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1 text-xs text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700/50 rounded-lg transition-all"
          >
            {copied ? (
              <>
                <svg className="w-3.5 h-3.5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-green-400">Copied!</span>
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy markdown
              </>
            )}
          </button>
        )}
      </div>

      <div className="relative bg-slate-900/60 border border-slate-700/50 rounded-xl p-6 min-h-24">
        {isLoading && !content && (
          <div className="flex items-center gap-3 text-slate-400">
            <div className="relative w-5 h-5 flex-shrink-0">
              <div className="absolute inset-0 rounded-full border-2 border-blue-500/30" />
              <div className="absolute inset-0 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
            </div>
            <span className="text-sm">Generating changelog…</span>
          </div>
        )}

        {content && (
          <div className="prose prose-invert prose-blue prose-sm max-w-none prose-headings:text-blue-300 prose-a:text-blue-400 prose-code:text-blue-300 prose-code:bg-slate-800 prose-code:rounded prose-code:px-1 prose-pre:bg-slate-800 prose-pre:border prose-pre:border-slate-700">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
          </div>
        )}

        {isLoading && content && (
          <div className="mt-4 flex items-center gap-2 text-slate-500 text-xs">
            <div className="w-3 h-3 rounded-full border border-blue-500 border-t-transparent animate-spin" />
            <span>Still generating…</span>
          </div>
        )}
      </div>
    </div>
  );
}
