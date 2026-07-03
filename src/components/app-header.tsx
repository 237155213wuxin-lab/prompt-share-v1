"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { Check, LogOut, Plus, UserRound, X } from "lucide-react";
import { CreatePromptModal } from "@/components/create-prompt-modal";
import { getUserById, currentUserId } from "@/lib/mock-data";

export function AppHeader() {
  const user = getUserById(currentUserId);
  const [nickname, setNickname] = useState(user?.nickname ?? "访客");
  const [draftNickname, setDraftNickname] = useState(user?.nickname ?? "访客");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNicknameOpen, setIsNicknameOpen] = useState(false);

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

  return (
    <>
      <header className="sticky top-0 z-[70] border-b border-white/10 bg-[#05080b]/72 backdrop-blur-glass">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-cyanfire/35 bg-cyanfire/10 text-lg font-semibold text-cyanfire shadow-glow">
              见
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold tracking-wide text-white">见团队提示词</span>
              <span className="block truncate text-xs text-white/45">team prompt archive</span>
            </span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex h-12 items-center gap-2 rounded border border-cyanfire/40 bg-cyanfire px-5 text-base font-semibold text-black transition hover:shadow-glow"
            >
              <Plus size={18} aria-hidden="true" />
              <span className="hidden sm:inline">创建</span>
            </button>
            <Link
              href="/my"
              className="inline-flex h-10 items-center gap-2 rounded border border-white/10 bg-white/[0.06] px-3 text-sm text-white transition hover:border-cyanfire/40 hover:text-cyanfire"
            >
              <UserRound size={16} aria-hidden="true" />
              <span className="hidden sm:inline">我的提示词</span>
            </Link>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsUserMenuOpen((open) => !open)}
                className={`inline-flex h-10 max-w-36 items-center gap-2 rounded border px-3 text-sm text-white transition ${isUserMenuOpen ? "border-cyanfire/40 bg-white/[0.08]" : "border-white/10 bg-white/[0.06] hover:border-cyanfire/40"}`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-cyanfire/10 text-xs font-semibold text-cyanfire">
                  {nickname.slice(0, 1)}
                </span>
                <span className="hidden truncate sm:block">{nickname}</span>
              </button>
              {isUserMenuOpen ? (
                <div className="absolute right-0 top-12 z-[90] w-44 rounded border border-white/10 bg-[#071014]/98 p-2 shadow-2xl backdrop-blur-glass">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNicknameOpen(true);
                      setIsUserMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded px-3 py-2 text-left text-sm text-white/70 hover:bg-white/10 hover:text-white"
                  >
                    修改昵称
                  </button>
                  <Link href="/login" className="flex w-full items-center justify-between rounded px-3 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white">
                    切换账号
                  </Link>
                  <Link href="/login" className="flex w-full items-center justify-between rounded px-3 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white">
                    退出登录
                    <LogOut size={14} aria-hidden="true" />
                  </Link>
                </div>
              ) : null}
            </div>
          </nav>
        </div>
      </header>

      {isCreateOpen ? <CreatePromptModal onClose={() => setIsCreateOpen(false)} /> : null}

      {isNicknameOpen ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 backdrop-blur-md" role="dialog" aria-modal="true">
          <button className="absolute inset-0 cursor-default" onClick={() => setIsNicknameOpen(false)} aria-label="关闭昵称修改" />
          <form onSubmit={saveNickname} className="glass-panel relative w-full max-w-sm rounded p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-white">修改昵称</h2>
              <button
                type="button"
                onClick={() => setIsNicknameOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded border border-white/10 bg-white/[0.05] text-white/70 hover:border-cyanfire/40 hover:text-cyanfire"
                title="关闭"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>
            <label className="block">
              <span className="mb-2 block text-sm text-white/60">昵称</span>
              <input
                value={draftNickname}
                onChange={(event) => setDraftNickname(event.target.value)}
                className="h-11 w-full rounded border border-white/10 bg-black/30 px-3 text-white outline-none placeholder:text-white/30 focus:border-cyanfire/50"
                maxLength={16}
                placeholder="输入新的昵称"
              />
            </label>
            <button type="submit" className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded bg-cyanfire px-4 text-sm font-semibold text-black transition hover:shadow-glow">
              <Check size={16} aria-hidden="true" />
              保存昵称
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}