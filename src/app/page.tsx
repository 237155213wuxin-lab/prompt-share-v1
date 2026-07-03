"use client";

import { useMemo, useState } from "react";
import { AppHeader } from "@/components/app-header";
import { PromptCard } from "@/components/prompt-card";
import { PromptModal } from "@/components/prompt-modal";
import {
  currentUserId,
  getUserById,
  mockFavorites,
  mockPrompts,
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
  const [sort, setSort] = useState<SortMode>("latest");
  const [selectedPrompt, setSelectedPrompt] = useState<MockPrompt | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(
    mockFavorites.filter((favorite) => favorite.userId === currentUserId).map((favorite) => favorite.promptId),
  );
  const [favoriteCounts, setFavoriteCounts] = useState<Record<string, number>>(buildInitialCounts);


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

  function showToast(message: string) {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage(null), 1600);
  }

  function toggleFavorite(promptId: string) {
    setFavoriteIds((current) => {
      const exists = current.includes(promptId);
      setFavoriteCounts((counts) => ({
        ...counts,
        [promptId]: Math.max(0, (counts[promptId] ?? 0) + (exists ? -1 : 1)),
      }));
      showToast(exists ? "已取消收藏" : "已收藏");
      return exists ? current.filter((id) => id !== promptId) : [...current, promptId];
    });
  }

  async function copyPrompt(prompt: MockPrompt) {
    try {
      await navigator.clipboard?.writeText(prompt.content);
    } catch {
      // Local prototype feedback still works if clipboard access is unavailable.
    }
    setCopiedId(prompt.id);
    showToast("已复制提示词");
    window.setTimeout(() => setCopiedId(null), 1300);
  }


  return (
    <main className="min-h-screen">
      <AppHeader searchValue={query} onSearchChange={setQuery} sort={sort} onSortChange={setSort} authorId={authorId} onAuthorChange={setAuthorId} />

      <section className="relative mx-auto max-w-[1500px] px-4 pb-12 pt-7 sm:px-6 lg:px-8">
        {visiblePrompts.length > 0 ? (
          <div className="reveal-up reveal-delay-2 columns-1 gap-5 sm:columns-2 lg:columns-3 2xl:columns-4">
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
          <div className="glass-panel reveal-up reveal-delay-2 rounded-[30px] p-10 text-center text-white/62">没有匹配的提示词，换个关键词试试。</div>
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
      {toastMessage ? (
        <div className="fixed bottom-6 left-1/2 z-[130] -translate-x-1/2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black shadow-[0_18px_55px_rgba(66,232,255,0.26)]">
          {toastMessage}
        </div>
      ) : null}
    </main>
  );
}


