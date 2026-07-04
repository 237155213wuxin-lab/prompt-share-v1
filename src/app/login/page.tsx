"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, KeyRound, UserRound } from "lucide-react";

async function readApiError(response: Response, fallback: string) {
  const body = await response.json().catch(() => null);
  return String(body?.error ?? fallback);
}

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError("请输入账号和密码；如果还没有账号，请先注册。");
      return;
    }
    setIsSubmitting(true);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    setIsSubmitting(false);
    if (!response.ok) {
      const message = await readApiError(response, "账号或密码不正确。");
      setError(message.includes("注册") ? message : `${message} 如果还没有账号，请先注册。`);
      return;
    }
    const nextPath = new URLSearchParams(window.location.search).get("next");
    window.location.href = nextPath || "/";
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
      <form onSubmit={handleSubmit} className="glass-panel solid-glass reveal-up w-full max-w-sm rounded-[32px] p-5 sm:p-6">
        <div className="mb-6 text-center">
          <h1 className="title-gradient text-3xl font-extrabold tracking-tight">登录</h1>
        </div>

        <label className="mb-4 block">
          <span className="mb-2 block text-sm text-white/42">账号</span>
          <span className="flex h-12 items-center gap-3 rounded-2xl bg-white/[0.1] px-3 focus-within:bg-white/[0.14]">
            <UserRound size={17} className="text-cyan-100/72" aria-hidden="true" />
            <input value={username} onChange={(event) => setUsername(event.target.value)} className="min-w-0 flex-1 bg-transparent text-white outline-none" autoComplete="username" aria-label="账号" />
          </span>
        </label>

        <label className="mb-5 block">
          <span className="mb-2 block text-sm text-white/42">密码</span>
          <span className="flex h-12 items-center gap-3 rounded-2xl bg-white/[0.1] px-3 focus-within:bg-white/[0.14]">
            <KeyRound size={17} className="text-cyan-100/72" aria-hidden="true" />
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" className="min-w-0 flex-1 bg-transparent text-white outline-none" autoComplete="current-password" aria-label="密码" />
          </span>
        </label>

        {error ? <p className="mb-4 rounded-2xl bg-red-400/12 px-3 py-2 text-sm leading-6 text-red-100">{error}</p> : null}

        <button type="submit" disabled={isSubmitting} className="spring-button cta-gradient inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting ? "登录中..." : "进入"}
          <ArrowRight size={16} aria-hidden="true" />
        </button>

        <p className="mt-5 text-center text-sm text-white/42">
          还没有账号？
          <Link href="/register" className="ml-2 text-cyan-100/72 hover:text-white">注册</Link>
        </p>
      </form>
    </main>
  );
}