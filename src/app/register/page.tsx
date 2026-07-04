"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgePlus, KeyRound, UserRound } from "lucide-react";

async function readApiError(response: Response, fallback: string) {
  const body = await response.json().catch(() => null);
  return String(body?.error ?? fallback);
}

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!nickname.trim() || !username.trim() || !password) {
      setError("请填写昵称、账号和密码。");
      return;
    }
    setIsSubmitting(true);
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, nickname, password }),
    });
    setIsSubmitting(false);
    if (!response.ok) {
      setError(await readApiError(response, "注册失败，请稍后重试。"));
      return;
    }
    window.location.href = "/";
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
      <section className="w-full max-w-sm">
        <form onSubmit={handleSubmit} className="glass-panel solid-glass reveal-up rounded-[32px] p-5 sm:p-6">
          <div className="mb-6 text-center">
            <h1 className="title-gradient text-3xl font-extrabold tracking-tight">注册</h1>
          </div>

          <label className="mb-4 block">
            <span className="mb-2 block text-sm text-white/60">昵称</span>
            <span className="flex h-12 items-center gap-3 rounded-2xl bg-white/[0.1] px-3 focus-within:bg-white/[0.14]">
              <BadgePlus size={17} className="text-cyan-100" aria-hidden="true" />
              <input value={nickname} onChange={(event) => setNickname(event.target.value)} className="min-w-0 flex-1 bg-transparent text-white outline-none" maxLength={16} autoComplete="nickname" aria-label="昵称" />
            </span>
          </label>

          <label className="mb-4 block">
            <span className="mb-2 block text-sm text-white/60">账号</span>
            <span className="flex h-12 items-center gap-3 rounded-2xl bg-white/[0.1] px-3 focus-within:bg-white/[0.14]">
              <UserRound size={17} className="text-cyan-100" aria-hidden="true" />
              <input value={username} onChange={(event) => setUsername(event.target.value)} className="min-w-0 flex-1 bg-transparent text-white outline-none" autoComplete="username" aria-label="账号" />
            </span>
          </label>

          <label className="mb-5 block">
            <span className="mb-2 block text-sm text-white/60">密码</span>
            <span className="flex h-12 items-center gap-3 rounded-2xl bg-white/[0.1] px-3 focus-within:bg-white/[0.14]">
              <KeyRound size={17} className="text-cyan-100" aria-hidden="true" />
              <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" className="min-w-0 flex-1 bg-transparent text-white outline-none" autoComplete="new-password" aria-label="密码" />
            </span>
          </label>

          {error ? <p className="mb-4 rounded-2xl bg-red-400/12 px-3 py-2 text-sm leading-6 text-red-100">{error}</p> : null}

          <button type="submit" disabled={isSubmitting} className="spring-button cta-gradient inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60">
            {isSubmitting ? "注册中..." : "完成注册"}
            <ArrowRight size={17} aria-hidden="true" />
          </button>

          <p className="mt-5 text-center text-sm text-white/50">
            已有账号？
            <Link href="/login" className="ml-2 text-cyan-100 hover:text-white">登录</Link>
          </p>
        </form>
      </section>
    </main>
  );
}