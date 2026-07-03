"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { CreatePromptModal } from "@/components/create-prompt-modal";
import { PromptCard } from "@/components/prompt-card";
import { PromptModal } from "@/components/prompt-modal";
import {
  currentUserId,
  getUserById,
  mockFavorites,
  mockPrompts,
  type MockPrompt,
} from "@/lib/mock-data";

type TabKey = "published" | "favorites";

function buildInitialCounts() {
  return mockPrompts.reduce<Record<string, number>>((acc, prompt) => {
    acc[prompt.id] = mockFavorites.filter((favorite) => favorite.promptId === prompt.id).length;
    return acc;
  }, {});
}

export default function MyPromptsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("published");
  const [selectedPrompt, setSelectedPrompt] = useState<MockPrompt | null>(null);
  const [editingPrompt, setEditingPrompt] = useState<MockPrompt | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(
    mockFavorites.filter((favorite) => favorite.userId === currentUserId).map((favorite) => favorite.promptId),
  );
  const [favoriteCounts, setFavoriteCounts] = useState<Record<string, number>>(buildInitialCounts);

  const prompts = useMemo(() => {
    if (activeTab === "published") {
      return mockPrompts.filter((prompt) => prompt.authorId === currentUserId);
    }
    return mockPrompts.filter((prompt) => favoriteIds.includes(prompt.id));
  }, [activeTab, favoriteIds]);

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
    } catch {}
    setCopiedId(prompt.id);
    window.setTimeout(() => setCopiedId(null), 1300);
  }

  return (
    <main className="min-h-screen">
      <div className="cyber-grid pointer-events-none fixed inset-x-0 top-0 h-96" />
      <AppHeader />

      <section className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="inline-flex h-10 w-fit items-center gap-2 rounded border border-white/10 bg-white/[0.05] px-3 text-sm text-white/75 transition hover:border-cyanfire/40 hover:text-cyanfire">
            <ArrowLeft size={16} aria-hidden="true" />
            返回主页
          </Link>
          <div className="glass-panel inline-flex rounded p-1">
            <button
              onClick={() => setActiveTab("published")}
              className={`h-10 rounded px-4 text-sm transition ${activeTab === "published" ? "bg-cyanfire text-black" : "text-white/70 hover:text-white"}`}
            >
              我发布的
            </button>
            <button
              onClick={() => setActiveTab("favorites")}
              className={`h-10 rounded px-4 text-sm transition ${activeTab === "favorites" ? "bg-cyanfire text-black" : "text-white/70 hover:text-white"}`}
            >
              我收藏的
            </button>
          </div>
        </div>

        {prompts.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {prompts.map((prompt) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                author={getUserById(prompt.authorId)}
                favoriteCount={favoriteCounts[prompt.id] ?? 0}
                isFavorited={favoriteIds.includes(prompt.id)}
                copied={copiedId === prompt.id}
                canEdit={activeTab === "published" && prompt.authorId === currentUserId}
                onOpen={() => setSelectedPrompt(prompt)}
                onCopy={() => copyPrompt(prompt)}
                onToggleFavorite={() => toggleFavorite(prompt.id)}
                onEdit={() => setEditingPrompt(prompt)}
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel rounded p-10 text-center text-white/60">这里暂时没有内容。</div>
        )}
      </section>

      {editingPrompt ? (
        <CreatePromptModal
          title="编辑提示词"
          eyebrow="EDIT PROMPT"
          submitLabel="保存修改"
          initialTheme={editingPrompt.theme}
          initialContent={editingPrompt.content}
          onClose={() => setEditingPrompt(null)}
        />
      ) : null}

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