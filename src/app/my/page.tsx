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
  const [toastMessage, setToastMessage] = useState<string | null>(null);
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
      <AppHeader />

      <section className="relative mx-auto max-w-[1500px] px-4 pb-12 pt-7 sm:px-6 lg:px-8">
        <div className="reveal-up reveal-delay-1 relative mb-8 flex flex-col items-center gap-4 sm:min-h-11">
          <Link
            href="/"
            className="spring-button inline-flex h-11 w-fit items-center gap-2 rounded-full bg-white/[0.07] px-4 text-sm text-white/70 hover:bg-white/[0.13] hover:text-white sm:absolute sm:left-0 sm:top-0"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            返回主页
          </Link>
          <div className="inline-flex w-fit rounded-full bg-white/[0.07] p-1">
            <button
              onClick={() => setActiveTab("published")}
              className={`spring-button h-10 rounded-full px-5 text-sm transition ${activeTab === "published" ? "cta-gradient" : "text-white/62 hover:text-white"}`}
            >
              我发布的
            </button>
            <button
              onClick={() => setActiveTab("favorites")}
              className={`spring-button h-10 rounded-full px-5 text-sm transition ${activeTab === "favorites" ? "cta-gradient" : "text-white/62 hover:text-white"}`}
            >
              我收藏的
            </button>
          </div>
        </div>

        {prompts.length > 0 ? (
          <div className="reveal-up reveal-delay-2 columns-1 gap-5 sm:columns-2 lg:columns-3 2xl:columns-4">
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
          <div className="glass-panel reveal-up reveal-delay-2 rounded-[30px] p-10 text-center text-white/62">这里暂时没有内容。</div>
        )}
      </section>

      {editingPrompt ? (
        <CreatePromptModal
          title="编辑提示词"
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
      {toastMessage ? (
        <div className="fixed bottom-6 left-1/2 z-[130] -translate-x-1/2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black shadow-[0_18px_55px_rgba(66,232,255,0.26)]">
          {toastMessage}
        </div>
      ) : null}
    </main>
  );
}

