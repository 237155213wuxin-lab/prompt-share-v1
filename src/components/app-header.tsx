"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, LogOut, Plus, Search, SlidersHorizontal, UserRound, X } from "lucide-react";
import { CreatePromptModal } from "@/components/create-prompt-modal";
import type { AppUser, SortMode } from "@/lib/types";

type PromptFormValues = {
  theme: string;
  content: string;
  imagePath?: string | null;
};

type AppHeaderProps = {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  sort?: SortMode;
  onSortChange?: (value: SortMode) => void;
  authorId?: string;
  onAuthorChange?: (value: string) => void;
  users?: AppUser[];
  onPromptChanged?: () => void | Promise<void>;
};

async function readApiError(response: Response, fallback: string) {
  const body = await response.json().catch(() => null);
  return String(body?.error ?? fallback);
}

export function AppHeader({ searchValue, onSearchChange, sort, onSortChange, authorId = "all", onAuthorChange, users = [], onPromptChanged }: AppHeaderProps) {
  const router = useRouter();
  const [nickname, setNickname] = useState("访客");
  const [draftNickname, setDraftNickname] = useState("访客");
  const [nicknameError, setNicknameError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNicknameOpen, setIsNicknameOpen] = useState(false);
  const [isAuthorMenuOpen, setIsAuthorMenuOpen] = useState(false);
  const hasSearch = typeof onSearchChange === "function";
  const hasFilters = typeof onSortChange === "function" && typeof onAuthorChange === "function";
  const selectedAuthor = authorId === "all" ? "全部用户" : users.find((user) => user.id === authorId)?.nickname ?? "全部用户";

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : undefined))
      .then((data) => {
        if (data?.user?.nickname) {
          setNickname(data.user.nickname);
          setDraftNickname(data.user.nickname);
        }
      })
      .catch(() => undefined);
  }, []);

  async function createPrompt(data: PromptFormValues) {
    const response = await fetch("/api/prompts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (response.status === 401) {
      router.replace("/login");
      return;
    }
    if (!response.ok) throw new Error(await readApiError(response, "创建失败"));
    setIsCreateOpen(false);
    await onPromptChanged?.();
  }

  async function saveNickname(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNicknameError(null);
    const response = await fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nickname: draftNickname }),
    });
    if (!response.ok) {
      setNicknameError(await readApiError(response, "保存失败"));
      return;
    }
    const body = (await response.json()) as { user: AppUser };
    setNickname(body.user.nickname);
    setDraftNickname(body.user.nickname);
    setIsNicknameOpen(false);
    await onPromptChanged?.();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
  }

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-32 bg-gradient-to-b from-black via-black/92 to-transparent" />
      <header className="reveal-up sticky top-0 z-[90] border-b border-white/10 bg-black/82 px-4 py-3 backdrop-blur-2xl sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-3 lg:flex-row lg:items-center">

          {hasSearch ? (
            <label className="flex min-h-11 w-full items-center gap-3 rounded-full bg-white/[0.08] px-4 text-sm text-white/68 transition focus-within:bg-white/[0.13] focus-within:text-white lg:max-w-xl lg:flex-1">
              <Search size={16} aria-hidden="true" />
              <input value={searchValue ?? ""} onChange={(event) => onSearchChange?.(event.target.value)} placeholder="搜索主题或提示词正文" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-white/35" />
            </label>
          ) : null}

          {hasFilters ? (
            <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
              <button className={`spring-button h-11 rounded-full px-4 text-sm font-medium ${sort === "latest" ? "cta-gradient" : "bg-white/[0.07] text-white/68 hover:bg-white/[0.13] hover:text-white"}`} onClick={() => onSortChange?.("latest")}>最新</button>
              <button className={`spring-button h-11 rounded-full px-4 text-sm font-medium ${sort === "favoriteCount" ? "cta-gradient" : "bg-white/[0.07] text-white/68 hover:bg-white/[0.13] hover:text-white"}`} onClick={() => onSortChange?.("favoriteCount")}>收藏最多</button>
              <div className="relative">
                <button type="button" onClick={() => setIsAuthorMenuOpen((open) => !open)} className={`spring-button flex h-11 min-w-36 items-center justify-between gap-2 rounded-full px-4 text-sm font-medium ${isAuthorMenuOpen ? "cta-gradient" : "bg-white/[0.07] text-white/68 hover:bg-white/[0.13] hover:text-white"}`}>
                  <span className="flex min-w-0 items-center gap-2"><SlidersHorizontal size={15} aria-hidden="true" /><span className="truncate">{selectedAuthor}</span></span>
                  <ChevronDown size={14} className={`shrink-0 transition ${isAuthorMenuOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {isAuthorMenuOpen ? (
                  <div className="glass-panel solid-glass absolute right-0 top-full z-[120] mt-3 w-60 rounded-[26px] p-2">
                    <button type="button" onClick={() => { onAuthorChange?.("all"); setIsAuthorMenuOpen(false); }} className={`spring-button flex h-11 w-full items-center rounded-2xl px-3 text-left text-sm ${authorId === "all" ? "cta-gradient" : "text-white/70 hover:bg-white/[0.12] hover:text-white"}`}>全部用户</button>
                    {users.map((user) => (
                      <button key={user.id} type="button" onClick={() => { onAuthorChange?.(user.id); setIsAuthorMenuOpen(false); }} className={`spring-button flex h-11 w-full items-center rounded-2xl px-3 text-left text-sm ${authorId === user.id ? "cta-gradient" : "text-white/70 hover:bg-white/[0.12] hover:text-white"}`}>{user.nickname}</button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          <nav className="flex items-center gap-2 sm:gap-3 lg:ml-auto lg:shrink-0">
            <button type="button" onClick={() => setIsCreateOpen(true)} className="spring-button cta-gradient inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold sm:px-5"><Plus size={18} aria-hidden="true" /><span className="hidden sm:inline">创建提示词</span></button>
            <Link href="/my" className="spring-button inline-flex h-11 items-center gap-2 rounded-full bg-white/[0.07] px-3 text-sm font-medium text-white/72 hover:bg-white/[0.13] hover:text-white sm:px-4"><UserRound size={16} aria-hidden="true" /><span className="hidden sm:inline">我的提示词</span></Link>
            <div className="relative" onMouseLeave={() => setIsUserMenuOpen(false)}>
              <button type="button" onClick={() => setIsUserMenuOpen((open) => !open)} className="spring-button inline-flex h-11 max-w-40 items-center gap-2 rounded-full bg-white/[0.07] px-2.5 text-sm text-white/72 hover:bg-white/[0.13] hover:text-white"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-black">{nickname.slice(0, 1)}</span><span className="hidden truncate sm:block">{nickname}</span></button>
              {isUserMenuOpen ? (
                <>
                  <div className="absolute right-0 top-11 h-3 w-48" />
                  <div className="glass-panel solid-glass absolute right-0 top-14 z-[140] w-48 rounded-[26px] p-2 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
                    <button type="button" onClick={() => { setIsNicknameOpen(true); setIsUserMenuOpen(false); }} className="spring-button flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-sm text-white/70 hover:bg-white/[0.12] hover:text-white">修改昵称</button>
                    <Link href="/login" className="spring-button flex w-full items-center justify-between rounded-2xl px-3 py-2 text-sm text-white/70 hover:bg-white/[0.12] hover:text-white">切换账号</Link>
                    <button type="button" onClick={logout} className="spring-button flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-sm text-white/70 hover:bg-white/[0.12] hover:text-white"><span>退出登录</span><LogOut size={14} aria-hidden="true" /></button>
                  </div>
                </>
              ) : null}
            </div>
          </nav>
        </div>
      </header>

      {isCreateOpen ? <CreatePromptModal onClose={() => setIsCreateOpen(false)} onSubmit={createPrompt} /> : null}

      {isNicknameOpen ? (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/68 px-4 backdrop-blur-lg" role="dialog" aria-modal="true">
          <button className="absolute inset-0 cursor-default" onClick={() => setIsNicknameOpen(false)} aria-label="关闭昵称修改" />
          <form onSubmit={saveNickname} className="glass-panel solid-glass reveal-up relative w-full max-w-sm rounded-[32px] p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="title-gradient text-lg font-bold tracking-tight">修改昵称</h2>
              <button type="button" onClick={() => setIsNicknameOpen(false)} className="spring-button flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.1] text-white/62 hover:bg-white hover:text-black" title="关闭"><X size={17} aria-hidden="true" /></button>
            </div>
            <label className="block">
              <span className="mb-2 block text-sm text-white/56">昵称</span>
              <input value={draftNickname} onChange={(event) => setDraftNickname(event.target.value)} className="h-11 w-full rounded-2xl bg-white/[0.1] px-3 text-white outline-none placeholder:text-white/30 focus:bg-white/[0.14]" maxLength={16} />
            </label>
            {nicknameError ? <p className="mt-3 rounded-2xl bg-red-400/12 px-3 py-2 text-sm text-red-100">{nicknameError}</p> : null}
            <button type="submit" className="spring-button cta-gradient mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold"><Check size={16} aria-hidden="true" />保存昵称</button>
          </form>
        </div>
      ) : null}
    </>
  );
}
