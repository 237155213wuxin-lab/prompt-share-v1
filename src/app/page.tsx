"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { PromptCard } from "@/components/prompt-card";
import { PromptModal } from "@/components/prompt-modal";
import type { AppUser, PromptListItem, SortMode } from "@/lib/types";

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [authorId, setAuthorId] = useState("all");
  const [sort, setSort] = useState<SortMode>("latest");
  const [prompts, setPrompts] = useState<PromptListItem[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<PromptListItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadPrompts = useCallback(async () => {
    const params = new URLSearchParams({ query, authorId, sort });
    const response = await fetch(`/api/prompts?${params.toString()}`, { cache: "no-store" });
    if (response.status === 401) {
      window.location.replace("/login?next=%2F");
      return;
    }
    const data = await response.json();
    setPrompts(data.prompts ?? []);
    setUsers(data.users ?? []);
    setLoading(false);
  }, [authorId, query, sort]);

  useEffect(() => {
    loadPrompts();
  }, [loadPrompts]);

  function showToast(message: string) {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage(null), 1600);
  }

  async function toggleFavorite(prompt: PromptListItem) {
    const exists = Boolean(prompt.isFavorited);
    const nextPrompt = {
      ...prompt,
      isFavorited: !exists,
      favoriteCount: Math.max(0, prompt.favoriteCount + (exists ? -1 : 1)),
    };
    setPrompts((current) => current.map((item) => (item.id === prompt.id ? nextPrompt : item)));
    setSelectedPrompt((current) => (current?.id === prompt.id ? nextPrompt : current));
    const response = await fetch(`/api/favorites/${prompt.id}`, { method: exists ? "DELETE" : "POST" });
    if (!response.ok) {
      setPrompts((current) => current.map((item) => (item.id === prompt.id ? prompt : item)));
      setSelectedPrompt((current) => (current?.id === prompt.id ? prompt : current));
      showToast("操作失败");
      return;
    }
    showToast(exists ? "已取消收藏" : "已收藏");
    await loadPrompts();
  }

  async function copyPrompt(prompt: PromptListItem) {
    try {
      await navigator.clipboard?.writeText(prompt.content);
    } catch {}
    setCopiedId(prompt.id);
    showToast("已复制提示词");
    window.setTimeout(() => setCopiedId(null), 1300);
  }

  if (loading) return <main className="min-h-screen" />;

  return (
    <main className="min-h-screen">
      <AppHeader searchValue={query} onSearchChange={setQuery} sort={sort} onSortChange={setSort} authorId={authorId} onAuthorChange={setAuthorId} users={users} onPromptChanged={loadPrompts} />
      <section className="relative mx-auto max-w-[1500px] px-4 pb-12 pt-7 sm:px-6 lg:px-8">
        {prompts.length > 0 ? (
          <div className="reveal-up reveal-delay-2 columns-1 gap-5 sm:columns-2 lg:columns-3 2xl:columns-4">
            {prompts.map((prompt) => (
              <PromptCard key={prompt.id} prompt={prompt} author={prompt.author} favoriteCount={prompt.favoriteCount} isFavorited={prompt.isFavorited} copied={copiedId === prompt.id} onOpen={() => setSelectedPrompt(prompt)} onCopy={() => copyPrompt(prompt)} onToggleFavorite={() => toggleFavorite(prompt)} />
            ))}
          </div>
        ) : (
          <div className="reveal-up reveal-delay-2 flex min-h-[48vh] items-center justify-center text-sm text-white/45">暂无人上传</div>
        )}
      </section>
      {selectedPrompt ? <PromptModal prompt={selectedPrompt} author={selectedPrompt.author} favoriteCount={selectedPrompt.favoriteCount} isFavorited={selectedPrompt.isFavorited} copied={copiedId === selectedPrompt.id} onClose={() => setSelectedPrompt(null)} onCopy={() => copyPrompt(selectedPrompt)} onToggleFavorite={() => toggleFavorite(selectedPrompt)} /> : null}
      {toastMessage ? <div className="fixed bottom-6 left-1/2 z-[130] -translate-x-1/2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black shadow-[0_18px_55px_rgba(66,232,255,0.26)]">{toastMessage}</div> : null}
    </main>
  );
}
