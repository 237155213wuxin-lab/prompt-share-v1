import Link from "next/link";
import { ArrowRight, KeyRound, UserRound } from "lucide-react";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
      <form className="glass-panel solid-glass reveal-up w-full max-w-sm rounded-[32px] p-5 sm:p-6">
        <div className="mb-6 text-center">
          <h1 className="title-gradient text-3xl font-extrabold tracking-tight">登录</h1>
          <p className="mt-2 text-sm text-white/42">进入团队提示词</p>
        </div>

        <label className="mb-4 block">
          <span className="mb-2 block text-sm text-white/42">账号</span>
          <span className="flex h-12 items-center gap-3 rounded-2xl bg-white/[0.1] px-3 focus-within:bg-white/[0.14]">
            <UserRound size={17} className="text-cyan-100/72" aria-hidden="true" />
            <input className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/24" placeholder="lin" />
          </span>
        </label>

        <label className="mb-5 block">
          <span className="mb-2 block text-sm text-white/42">密码</span>
          <span className="flex h-12 items-center gap-3 rounded-2xl bg-white/[0.1] px-3 focus-within:bg-white/[0.14]">
            <KeyRound size={17} className="text-cyan-100/72" aria-hidden="true" />
            <input type="password" className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/24" placeholder="••••••••" />
          </span>
        </label>

        <Link href="/" className="spring-button cta-gradient inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold">
          进入
          <ArrowRight size={16} aria-hidden="true" />
        </Link>

        <p className="mt-5 text-center text-sm text-white/42">
          还没有账号？
          <Link href="/register" className="ml-2 text-cyan-100/72 hover:text-white">注册</Link>
        </p>
      </form>
    </main>
  );
}
