"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Fuse from "fuse.js";
import clsx from "clsx";

interface RepoSelectorProps {
  selected: string[];
  onChange: (repos: string[]) => void;
}

export default function RepoSelector({ selected, onChange }: RepoSelectorProps) {
  const [repos, setRepos] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/repos")
      .then((r) => r.json())
      .then((data) => {
        setRepos(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setFetchError(true);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fuse = useMemo(
    () => new Fuse(repos, { threshold: 0.4 }),
    [repos]
  );

  const filtered = useMemo(() => {
    const available = repos.filter((r) => !selected.includes(r));
    if (!query) return available.slice(0, 8);
    return new Fuse(available, { threshold: 0.4 })
      .search(query)
      .map((r) => r.item)
      .slice(0, 8);
  }, [fuse, query, repos, selected]);

  const toggle = (repo: string) => {
    if (selected.includes(repo)) {
      onChange(selected.filter((r) => r !== repo));
    } else {
      onChange([...selected, repo]);
      setQuery("");
      setIsOpen(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Selected chips */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {selected.map((repo) => (
            <span
              key={repo}
              className="flex items-center gap-1.5 pl-3 pr-2 py-1 text-sm bg-blue-950/70 border border-blue-800/60 rounded-lg text-blue-200"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
              {repo}
              <button
                onClick={() => toggle(repo)}
                className="ml-0.5 w-4 h-4 flex items-center justify-center rounded text-blue-400 hover:text-white hover:bg-blue-700/50 transition-colors"
                aria-label={`Remove ${repo}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Input */}
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        placeholder={
          loading
            ? "Loading repositories..."
            : fetchError
            ? "Failed to load repositories"
            : selected.length === 0
            ? "Search and select repositories..."
            : "Add another repository..."
        }
        disabled={loading || fetchError}
        className="w-full px-4 py-2.5 bg-slate-800/60 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/70 focus:ring-1 focus:ring-blue-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      />

      {/* Dropdown */}
      {isOpen && !loading && (
        <div className="absolute z-50 w-full mt-1.5 bg-slate-900 border border-slate-700/50 rounded-xl shadow-2xl shadow-black/40 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="px-4 py-3 text-sm text-slate-500 text-center">
              {query ? "No repositories found" : "All repositories selected"}
            </div>
          ) : (
            filtered.map((repo) => {
              const [org, name] = repo.split("/");
              return (
                <button
                  key={repo}
                  onClick={() => toggle(repo)}
                  className="w-full text-left px-4 py-2.5 text-sm transition-colors text-slate-300 hover:bg-blue-900/30 hover:text-white border-b border-slate-800/50 last:border-0"
                >
                  <span className="text-slate-500">{org}/</span>
                  <span className="font-medium">{name}</span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
