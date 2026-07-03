import Link from "next/link";
import { ArrowRight, BadgePlus, KeyRound, UserRound } from "lucide-react";

export default function RegisterPage() {
  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-8 sm:px-6">
      <section className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1fr_430px]">
        <div className="reveal-up max-w-2xl">
          <h1 className="title-gradient text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl">创建团队账号</h1>
        </div>

        <form className="glass-panel solid-glass reveal-up reveal-delay-1 rounded-[32px] p-5 sm:p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">注册</h2>
            <p className="mt-2 text-sm text-white/50">填写账号、昵称和密码。</p>
          </div>

          <label className="mb-4 block">
            <span className="mb-2 block text-sm text-white/60">账号</span>
            <span className="flex h-12 items-center gap-3 rounded-2xl bg-white/[0.1] px-3 focus-within:bg-white/[0.14]">
              <UserRound size={17} className="text-cyan-100" aria-hidden="true" />
              <input className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/30" placeholder="username" />
            </span>
          </label>

          <label className="mb-4 block">
            <span className="mb-2 block text-sm text-white/60">昵称</span>
            <span className="flex h-12 items-center gap-3 rounded-2xl bg-white/[0.1] px-3 focus-within:bg-white/[0.14]">
              <BadgePlus size={17} className="text-cyan-100" aria-hidden="true" />
              <input className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/30" placeholder="团队里的显示名称" />
            </span>
          </label>

          <label className="mb-5 block">
            <span className="mb-2 block text-sm text-white/60">密码</span>
            <span className="flex h-12 items-center gap-3 rounded-2xl bg-white/[0.1] px-3 focus-within:bg-white/[0.14]">
              <KeyRound size={17} className="text-cyan-100" aria-hidden="true" />
              <input type="password" className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/30" placeholder="至少 6 位" />
            </span>
          </label>

          <Link href="/" className="spring-button cta-gradient inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold">
            完成注册
            <ArrowRight size={17} aria-hidden="true" />
          </Link>

          <p className="mt-5 text-center text-sm text-white/50">
            已有账号？
            <Link href="/login" className="ml-2 text-cyan-100 hover:text-white">登录</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
