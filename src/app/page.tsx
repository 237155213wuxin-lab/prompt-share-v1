"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { PromptCard } from "@/components/prompt-card";
import { PromptModal } from "@/components/prompt-modal";
import {
  currentUserId,
  getUserById,
  mockFavorites,
  mockPrompts,
  mockUsers,
  type MockPrompt,
} from "@/lib/mock-data";

type SortMode = "latest" | "favoriteCount";

function buildInitialCounts() {
  return mockPrompts.reduce<Record<string, number>>((acc, prompt) => {
    acc[prompt.id] = mockFavorites.filter((favorite) => favorite.promptId === prompt.id).length;
    return acc;
  }, {});
}

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [authorId, setAuthorId] = useState("all");
  const [authorMenuOpen, setAuthorMenuOpen] = useState(false);
  const [sort, setSort] = useState<SortMode>("latest");
  const [selectedPrompt, setSelectedPrompt] = useState<MockPrompt | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(
    mockFavorites.filter((favorite) => favorite.userId === currentUserId).map((favorite) => favorite.promptId),
  );
  const [favoriteCounts, setFavoriteCounts] = useState<Record<string, number>>(buildInitialCounts);

  const selectedAuthor = authorId === "all" ? "全部用户" : getUserById(authorId)?.nickname ?? "全部用户";

  const visiblePrompts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return mockPrompts
      .filter((prompt) => authorId === "all" || prompt.authorId === authorId)
      .filter((prompt) => {
        if (!normalized) return true;
        return `${prompt.theme} ${prompt.content}`.toLowerCase().includes(normalized);
      })
      .sort((a, b) => {
        if (sort === "favoriteCount") {
          return (favoriteCounts[b.id] ?? 0) - (favoriteCounts[a.id] ?? 0) || Date.parse(b.createdAt) - Date.parse(a.createdAt);
        }
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      });
  }, [authorId, favoriteCounts, query, sort]);

  function toggleFavorite(promptId: string) {
    setFavoriteIds((current) => {
      const exists = current.includes(promptId);
      setFavoriteCounts((counts) => ({
        ...counts,
        [promptId]: Math.max(0, (counts[promptId] ?? 0) + (exists ? -1 : 1)),
      }));
      return exists ? current.filter((id) => id !== promptId) : [...current, promptId];
    });
  }

  async function copyPrompt(prompt: MockPrompt) {
    try {
      await navigator.clipboard?.writeText(prompt.content);
    } catch {
      // Clipboard may be unavailable on non-secure local contexts; visual feedback still confirms the mock action.
    }
    setCopiedId(prompt.id);
    window.setTimeout(() => setCopiedId(null), 1300);
  }

  function chooseAuthor(nextAuthorId: string) {
    setAuthorId(nextAuthorId);
    setAuthorMenuOpen(false);
  }

  return (
    <main className="min-h-screen">
      <div className="cyber-grid pointer-events-none fixed inset-x-0 top-0 h-96" />
      <AppHeader />

      <section className="relative mx-auto max-w-7xl px-4 pb-8 pt-3 sm:px-6 lg:px-8">
        {authorMenuOpen ? <button className="fixed inset-0 z-30 cursor-default bg-black/45 backdrop-blur-[1px]" onClick={() => setAuthorMenuOpen(false)} aria-label="关闭用户筛选" /> : null}

        <div className="glass-panel relative z-40 mb-6 overflow-visible rounded p-3 sm:p-4">
          <div className="pointer-events-none absolute inset-0 rounded bg-[linear-gradient(135deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01))]" />
          <div className="relative">
            <div className="rounded border border-white/10 bg-black/25 p-3 sm:p-4">
              <div className="grid gap-3 lg:grid-cols-[1fr_auto_176px] lg:items-start">
                <label className="flex min-h-12 items-center gap-3 rounded border border-white/10 bg-black/30 px-3 transition focus-within:border-cyanfire/50 focus-within:shadow-glow">
                  <span className="text-lg text-cyanfire">&gt;</span>
                  <Search size={17} className="text-white/40" aria-hidden="true" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="搜索主题或提示词正文"
                    className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/30"
                  />
                </label>

                <div className="flex flex-wrap gap-2">
                  <button
                    className={`h-11 rounded border px-4 text-sm transition ${sort === "latest" ? "border-cyanfire/50 bg-cyanfire/10 text-cyanfire" : "border-white/10 bg-white/[0.04] text-white/70 hover:border-cyanfire/40"}`}
                    onClick={() => setSort("latest")}
                  >
                    最新
                  </button>
                  <button
                    className={`h-11 rounded border px-4 text-sm transition ${sort === "favoriteCount" ? "border-cyanfire/50 bg-cyanfire/10 text-cyanfire" : "border-white/10 bg-white/[0.04] text-white/70 hover:border-cyanfire/40"}`}
                    onClick={() => setSort("favoriteCount")}
                  >
                    收藏最多
                  </button>
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setAuthorMenuOpen((open) => !open)}
                    className={`flex h-11 w-full items-center justify-between gap-2 rounded border px-3 text-sm text-white transition ${authorMenuOpen ? "border-cyanfire/45 bg-white/[0.07]" : "border-white/10 bg-black/25 hover:border-cyanfire/40 hover:text-cyanfire"}`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <SlidersHorizontal size={16} className="text-cyanfire" aria-hidden="true" />
                      <span className="truncate">{selectedAuthor}</span>
                    </span>
                    <ChevronDown size={15} className={`shrink-0 transition ${authorMenuOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  {authorMenuOpen ? (
                    <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded border border-white/10 bg-[#071014]/98 p-1 shadow-2xl backdrop-blur-glass">
                      <button
                        type="button"
                        onClick={() => chooseAuthor("all")}
                        className={`flex h-10 w-full items-center gap-2 rounded px-3 text-left text-sm transition ${authorId === "all" ? "bg-cyanfire text-black" : "text-white/70 hover:bg-white/10 hover:text-white"}`}
                      >
                        <span className="flex h-5 w-5 items-center justify-center rounded bg-white/10 text-[10px]">全</span>
                        <span>全部用户</span>
                      </button>
                      {mockUsers.map((user) => (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => chooseAuthor(user.id)}
                          className={`flex h-10 w-full items-center gap-2 rounded px-3 text-left text-sm transition ${authorId === user.id ? "bg-cyanfire text-black" : "text-white/70 hover:bg-white/10 hover:text-white"}`}
                        >
                          <span className="flex h-5 w-5 items-center justify-center rounded bg-cyanfire/10 text-[10px] text-cyanfire">{user.nickname.slice(0, 1)}</span>
                          <span>{user.nickname}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>

        {visiblePrompts.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePrompts.map((prompt) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                author={getUserById(prompt.authorId)}
                favoriteCount={favoriteCounts[prompt.id] ?? 0}
                isFavorited={favoriteIds.includes(prompt.id)}
                copied={copiedId === prompt.id}
                onOpen={() => setSelectedPrompt(prompt)}
                onCopy={() => copyPrompt(prompt)}
                onToggleFavorite={() => toggleFavorite(prompt.id)}
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel rounded p-10 text-center text-white/60">没有匹配的提示词，换个关键词试试。</div>
        )}
      </section>

      {selectedPrompt ? (
        <PromptModal
          prompt={selectedPrompt}
          author={getUserById(selectedPrompt.authorId)}
          favoriteCount={favoriteCounts[selectedPrompt.id] ?? 0}
          isFavorited={favoriteIds.includes(selectedPrompt.id)}
          copied={copiedId === selectedPrompt.id}
          onClose={() => setSelectedPrompt(null)}
          onCopy={() => copyPrompt(selectedPrompt)}
          onToggleFavorite={() => toggleFavorite(selectedPrompt.id)}
        />
      ) : null}
    </main>
  );
}