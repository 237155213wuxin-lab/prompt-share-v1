"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { CreatePromptModal } from "@/components/create-prompt-modal";
import { PromptCard } from "@/components/prompt-card";
import { PromptModal } from "@/components/prompt-modal";
import type { AppUser, PromptListItem } from "@/lib/types";

type TabKey = "published" | "favorites";

async function readApiError(response: Response, fallback: string) {
  const body = await response.json().catch(() => null);
  return String(body?.error ?? fallback);
}

export default function MyPromptsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("published");
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [authors, setAuthors] = useState<AppUser[]>([]);
  const [prompts, setPrompts] = useState<PromptListItem[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<PromptListItem | null>(null);
  const [editingPrompt, setEditingPrompt] = useState<PromptListItem | null>(null);
  const [pendingDeletePrompt, setPendingDeletePrompt] = useState<PromptListItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  function showToast(message: string) {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage(null), 1600);
  }

  const loadMe = useCallback(async () => {
    const response = await fetch("/api/me", { cache: "no-store" });
    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }
    if (!response.ok) throw new Error(await readApiError(response, "读取用户失败。"));
    const body = (await response.json()) as { user: AppUser; authors: AppUser[] };
    setCurrentUser(body.user);
    setAuthors(body.authors);
  }, []);

  const loadPrompts = useCallback(async () => {
    setError(null);
    const response = await fetch(`/api/prompts?scope=${activeTab}`, { cache: "no-store" });
    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }
    if (!response.ok) throw new Error(await readApiError(response, "读取提示词失败。"));
    const body = (await response.json()) as { prompts: PromptListItem[] };
    setPrompts(body.prompts);
    setSelectedPrompt((selected) => (selected ? body.prompts.find((prompt) => prompt.id === selected.id) ?? null : null));
  }, [activeTab]);

  useEffect(() => {
    loadMe().catch((loadError) => setError(loadError instanceof Error ? loadError.message : "读取用户失败。"));
  }, [loadMe]);

  useEffect(() => {
    setIsLoading(true);
    loadPrompts().catch((loadError) => setError(loadError instanceof Error ? loadError.message : "读取提示词失败。")).finally(() => setIsLoading(false));
  }, [loadPrompts]);

  async function toggleFavorite(promptId: string) {
    const currentPrompt = prompts.find((prompt) => prompt.id === promptId) ?? selectedPrompt;
    if (!currentPrompt) return;

    const exists = Boolean(currentPrompt.isFavorited);
    const nextPrompt = {
      ...currentPrompt,
      isFavorited: !exists,
      favoriteCount: Math.max(0, currentPrompt.favoriteCount + (exists ? -1 : 1)),
    };

    setPrompts((current) =>
      current
        .map((prompt) => (prompt.id === promptId ? nextPrompt : prompt))
        .filter((prompt) => activeTab !== "favorites" || prompt.isFavorited),
    );
    setSelectedPrompt((prompt) => (prompt?.id === promptId ? (activeTab === "favorites" && exists ? null : nextPrompt) : prompt));

    const response = await fetch(`/api/favorites/${promptId}`, { method: exists ? "DELETE" : "POST" });
    if (!response.ok) {
      setPrompts((current) => current.map((prompt) => (prompt.id === promptId ? currentPrompt : prompt)));
      setSelectedPrompt((prompt) => (prompt?.id === promptId ? currentPrompt : prompt));
      showToast(await readApiError(response, "操作失败。"));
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

  async function updatePrompt(values: { theme: string; content: string; imagePath?: string | null }) {
    if (!editingPrompt) return;
    const response = await fetch(`/api/prompts/${editingPrompt.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
    if (!response.ok) throw new Error(await readApiError(response, "保存失败，请稍后重试。"));
    showToast("已保存修改");
    await loadPrompts();
  }

  function deletePrompt(prompt: PromptListItem) {
    setPendingDeletePrompt(prompt);
  }

  async function confirmDeletePrompt() {
    if (!pendingDeletePrompt) return;
    const prompt = pendingDeletePrompt;
    const response = await fetch(`/api/prompts/${prompt.id}`, { method: "DELETE" });
    if (!response.ok) {
      showToast(await readApiError(response, "删除失败。"));
      return;
    }
    setPrompts((current) => current.filter((item) => item.id !== prompt.id));
    setSelectedPrompt((selected) => (selected?.id === prompt.id ? null : selected));
    setPendingDeletePrompt(null);
    showToast("已删除提示词");
  }

  return (
    <main className="min-h-screen">
      {currentUser ? <AppHeader users={authors} onPromptChanged={loadPrompts} /> : null}

      <section className="relative mx-auto max-w-[1500px] px-4 pb-12 pt-7 sm:px-6 lg:px-8">
        <div className="reveal-up reveal-delay-1 relative mb-8 flex flex-col items-center gap-4 sm:min-h-11">
          <Link href="/" className="spring-button inline-flex h-11 w-fit items-center gap-2 rounded-full bg-white/[0.07] px-4 text-sm text-white/70 hover:bg-white/[0.13] hover:text-white sm:absolute sm:left-0 sm:top-0">
            <ArrowLeft size={16} aria-hidden="true" />
            返回主页
          </Link>
          <div className="inline-flex w-fit rounded-full bg-white/[0.07] p-1">
            <button onClick={() => setActiveTab("published")} className={`spring-button h-10 rounded-full px-5 text-sm transition ${activeTab === "published" ? "cta-gradient" : "text-white/62 hover:text-white"}`}>我发布的</button>
            <button onClick={() => setActiveTab("favorites")} className={`spring-button h-10 rounded-full px-5 text-sm transition ${activeTab === "favorites" ? "cta-gradient" : "text-white/62 hover:text-white"}`}>我收藏的</button>
          </div>
        </div>

        {error ? <div className="glass-panel reveal-up reveal-delay-2 mb-5 rounded-[30px] p-5 text-center text-red-100">{error}</div> : null}
        {isLoading ? (
          <div className="min-h-[48vh]" />
        ) : prompts.length > 0 ? (
          <div className="reveal-up reveal-delay-2 columns-1 gap-5 sm:columns-2 lg:columns-3 2xl:columns-4">
            {prompts.map((prompt) => (
              <PromptCard key={prompt.id} prompt={prompt} author={prompt.author} favoriteCount={prompt.favoriteCount} isFavorited={prompt.isFavorited} copied={copiedId === prompt.id} canEdit={activeTab === "published" && prompt.authorId === currentUser?.id} onOpen={() => setSelectedPrompt(prompt)} onCopy={() => copyPrompt(prompt)} onToggleFavorite={() => toggleFavorite(prompt.id)} onEdit={() => setEditingPrompt(prompt)} onDelete={() => deletePrompt(prompt)} />
            ))}
          </div>
        ) : (
          <div className="reveal-up reveal-delay-2 flex min-h-[52vh] items-start justify-center pt-16 text-xs text-white/42">这里暂时没有内容。</div>
        )}
      </section>

      {editingPrompt ? <CreatePromptModal title="编辑提示词" submitLabel="保存修改" initialTheme={editingPrompt.theme} initialContent={editingPrompt.content} initialImagePath={editingPrompt.imagePath} onClose={() => setEditingPrompt(null)} onSubmit={updatePrompt} /> : null}
      {selectedPrompt ? <PromptModal prompt={selectedPrompt} author={selectedPrompt.author} favoriteCount={selectedPrompt.favoriteCount} isFavorited={selectedPrompt.isFavorited} copied={copiedId === selectedPrompt.id} onClose={() => setSelectedPrompt(null)} onCopy={() => copyPrompt(selectedPrompt)} onToggleFavorite={() => toggleFavorite(selectedPrompt.id)} /> : null}
      {pendingDeletePrompt ? (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/68 px-4 backdrop-blur-lg" role="dialog" aria-modal="true">
          <button className="absolute inset-0 cursor-default" onClick={() => setPendingDeletePrompt(null)} aria-label="关闭删除确认" />
          <section className="glass-panel solid-glass reveal-up relative w-full max-w-sm rounded-[32px] p-5 shadow-[0_28px_90px_rgba(0,0,0,0.66)]">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-red-200/15 bg-red-400/12 text-red-100">
              <Trash2 size={18} aria-hidden="true" />
            </div>
            <h2 className="title-gradient text-xl font-bold">删除提示词</h2>
            <p className="mt-3 text-sm leading-6 text-white/58">确认删除「{pendingDeletePrompt.theme}」吗？删除后无法恢复。</p>
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => setPendingDeletePrompt(null)} className="spring-button h-11 flex-1 rounded-2xl bg-white/[0.08] px-4 text-sm font-semibold text-white/70 hover:bg-white/[0.14] hover:text-white">取消</button>
              <button type="button" onClick={confirmDeletePrompt} className="spring-button h-11 flex-1 rounded-2xl bg-red-400 px-4 text-sm font-semibold text-black hover:bg-red-300">删除</button>
            </div>
          </section>
        </div>
      ) : null}
      {toastMessage ? <div className="fixed bottom-6 left-1/2 z-[130] -translate-x-1/2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black shadow-[0_18px_55px_rgba(66,232,255,0.26)]">{toastMessage}</div> : null}
    </main>
  );
}
