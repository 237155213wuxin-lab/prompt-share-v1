"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, LogOut, Plus, Search, SlidersHorizontal, UserRound, X } from "lucide-react";
import { CreatePromptModal } from "@/components/create-prompt-modal";
import { getUserById, currentUserId, mockUsers } from "@/lib/mock-data";

type SortMode = "latest" | "favoriteCount";

type AppHeaderProps = {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  sort?: SortMode;
  onSortChange?: (value: SortMode) => void;
  authorId?: string;
  onAuthorChange?: (value: string) => void;
};

export function AppHeader({ searchValue, onSearchChange, sort, onSortChange, authorId = "all", onAuthorChange }: AppHeaderProps) {
  const user = getUserById(currentUserId);
  const [nickname, setNickname] = useState(user?.nickname ?? "访客");
  const [draftNickname, setDraftNickname] = useState(user?.nickname ?? "访客");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNicknameOpen, setIsNicknameOpen] = useState(false);
  const [isAuthorMenuOpen, setIsAuthorMenuOpen] = useState(false);
  const hasSearch = typeof onSearchChange === "function";
  const hasFilters = typeof onSortChange === "function" && typeof onAuthorChange === "function";
  const selectedAuthor = authorId === "all" ? "全部用户" : getUserById(authorId)?.nickname ?? "全部用户";

  useEffect(() => {
    const savedNickname = window.localStorage.getItem("prompt-share:nickname");
    if (savedNickname) {
      setNickname(savedNickname);
      setDraftNickname(savedNickname);
    }
  }, []);

  function saveNickname(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextNickname = draftNickname.trim() || user?.nickname || "访客";
    setNickname(nextNickname);
    setDraftNickname(nextNickname);
    window.localStorage.setItem("prompt-share:nickname", nextNickname);
    setIsNicknameOpen(false);
  }

  function chooseAuthor(nextAuthorId: string) {
    onAuthorChange?.(nextAuthorId);
    setIsAuthorMenuOpen(false);
  }

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-32 bg-gradient-to-b from-black via-black/92 to-transparent" />
      <header className="reveal-up sticky top-0 z-[90] border-b border-white/10 bg-black/82 px-4 py-3 backdrop-blur-2xl sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-3 lg:flex-row lg:items-center">
          <Link href="/" className="flex min-w-0 items-center lg:w-[170px]">
            <span className="title-gradient truncate text-xl font-extrabold tracking-tight sm:text-2xl">团队提示词</span>
          </Link>

          {hasSearch ? (
            <label className="flex min-h-11 w-full items-center gap-3 rounded-full bg-white/[0.08] px-4 text-sm text-white/68 transition focus-within:bg-white/[0.13] focus-within:text-white lg:max-w-xl lg:flex-1">
              <Search size={16} aria-hidden="true" />
              <input
                value={searchValue ?? ""}
                onChange={(event) => onSearchChange?.(event.target.value)}
                placeholder="搜索主题或提示词正文"
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-white/35"
              />
            </label>
          ) : null}

          {hasFilters ? (
            <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
              <button
                className={`spring-button h-11 rounded-full px-4 text-sm font-medium ${
                  sort === "latest" ? "cta-gradient" : "bg-white/[0.07] text-white/68 hover:bg-white/[0.13] hover:text-white"
                }`}
                onClick={() => onSortChange?.("latest")}
              >
                最新
              </button>
              <button
                className={`spring-button h-11 rounded-full px-4 text-sm font-medium ${
                  sort === "favoriteCount" ? "cta-gradient" : "bg-white/[0.07] text-white/68 hover:bg-white/[0.13] hover:text-white"
                }`}
                onClick={() => onSortChange?.("favoriteCount")}
              >
                收藏最多
              </button>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsAuthorMenuOpen((open) => !open)}
                  className={`spring-button flex h-11 min-w-36 items-center justify-between gap-2 rounded-full px-4 text-sm font-medium ${
                    isAuthorMenuOpen ? "cta-gradient" : "bg-white/[0.07] text-white/68 hover:bg-white/[0.13] hover:text-white"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <SlidersHorizontal size={15} aria-hidden="true" />
                    <span className="truncate">{selectedAuthor}</span>
                  </span>
                  <ChevronDown size={14} className={`shrink-0 transition ${isAuthorMenuOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {isAuthorMenuOpen ? (
                  <div className="glass-panel solid-glass absolute right-0 top-full z-[120] mt-3 w-60 rounded-[26px] p-2">
                    <button
                      type="button"
                      onClick={() => chooseAuthor("all")}
                      className={`spring-button flex h-11 w-full items-center rounded-2xl px-3 text-left text-sm ${
                        authorId === "all" ? "cta-gradient" : "text-white/70 hover:bg-white/[0.12] hover:text-white"
                      }`}
                    >
                      全部用户
                    </button>
                    {mockUsers.map((mockUser) => (
                      <button
                        key={mockUser.id}
                        type="button"
                        onClick={() => chooseAuthor(mockUser.id)}
                        className={`spring-button flex h-11 w-full items-center rounded-2xl px-3 text-left text-sm ${
                          authorId === mockUser.id ? "cta-gradient" : "text-white/70 hover:bg-white/[0.12] hover:text-white"
                        }`}
                      >
                        {mockUser.nickname}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          <nav className="flex items-center gap-2 sm:gap-3 lg:ml-auto lg:shrink-0">
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="spring-button cta-gradient inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold sm:px-5"
            >
              <Plus size={18} aria-hidden="true" />
              <span className="hidden sm:inline">创建提示词</span>
            </button>
            <Link
              href="/my"
              className="spring-button inline-flex h-11 items-center gap-2 rounded-full bg-white/[0.07] px-3 text-sm font-medium text-white/72 hover:bg-white/[0.13] hover:text-white sm:px-4"
            >
              <UserRound size={16} aria-hidden="true" />
              <span className="hidden sm:inline">我的提示词</span>
            </Link>
            <div className="relative" onMouseLeave={() => setIsUserMenuOpen(false)}>
              <button
                type="button"
                onClick={() => setIsUserMenuOpen((open) => !open)}
                className="spring-button inline-flex h-11 max-w-40 items-center gap-2 rounded-full bg-white/[0.07] px-2.5 text-sm text-white/72 hover:bg-white/[0.13] hover:text-white"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-black">
                  {nickname.slice(0, 1)}
                </span>
                <span className="hidden truncate sm:block">{nickname}</span>
              </button>
              {isUserMenuOpen ? (
                <>
                  <div className="absolute right-0 top-11 h-3 w-48" />
                  <div className="glass-panel solid-glass absolute right-0 top-14 z-[120] w-48 rounded-[26px] p-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNicknameOpen(true);
                        setIsUserMenuOpen(false);
                      }}
                      className="spring-button flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-sm text-white/70 hover:bg-white/[0.12] hover:text-white"
                    >
                      修改昵称
                    </button>
                    <Link href="/login" className="spring-button flex w-full items-center justify-between rounded-2xl px-3 py-2 text-sm text-white/70 hover:bg-white/[0.12] hover:text-white">
                      切换账号
                    </Link>
                    <Link href="/login" className="spring-button flex w-full items-center justify-between rounded-2xl px-3 py-2 text-sm text-white/70 hover:bg-white/[0.12] hover:text-white">
                      退出登录
                      <LogOut size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </>
              ) : null}
            </div>
          </nav>
        </div>
      </header>

      {isCreateOpen ? <CreatePromptModal onClose={() => setIsCreateOpen(false)} /> : null}

      {isNicknameOpen ? (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/68 px-4 backdrop-blur-lg" role="dialog" aria-modal="true">
          <button className="absolute inset-0 cursor-default" onClick={() => setIsNicknameOpen(false)} aria-label="关闭昵称修改" />
          <form onSubmit={saveNickname} className="glass-panel solid-glass reveal-up relative w-full max-w-sm rounded-[32px] p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="title-gradient text-lg font-bold tracking-tight">修改昵称</h2>
              <button
                type="button"
                onClick={() => setIsNicknameOpen(false)}
                className="spring-button flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.1] text-white/62 hover:bg-white hover:text-black"
                title="关闭"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>
            <label className="block">
              <span className="mb-2 block text-sm text-white/56">昵称</span>
              <input
                value={draftNickname}
                onChange={(event) => setDraftNickname(event.target.value)}
                className="h-11 w-full rounded-2xl bg-white/[0.1] px-3 text-white outline-none placeholder:text-white/30 focus:bg-white/[0.14]"
                maxLength={16}
                placeholder="输入新的昵称"
              />
            </label>
            <button type="submit" className="spring-button cta-gradient mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold">
              <Check size={16} aria-hidden="true" />
              保存昵称
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}
