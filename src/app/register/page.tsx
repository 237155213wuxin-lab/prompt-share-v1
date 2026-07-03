import Link from "next/link";
import { ArrowRight, BadgePlus, KeyRound, UserRound } from "lucide-react";

export default function RegisterPage() {
  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-8 sm:px-6">
      <div className="cyber-grid pointer-events-none absolute inset-x-0 top-0 h-96" />
      <section className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1fr_430px]">
        <div className="max-w-2xl">
          <p className="mb-4 text-sm text-cyanfire/100">OPEN REGISTER</p>
          <h1 className="text-4xl font-semibold leading-tight text-white sm:text-6xl">创建一个团队账号。</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-white/60">第一版继续开放注册，没有管理员角色。拿到访问地址的人都可以注册。</p>
        </div>

        <form className="glass-panel rounded p-5 sm:p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-white">注册</h2>
            <p className="mt-2 text-sm text-white/50">只需要账号、密码和昵称。</p>
          </div>

          <label className="mb-4 block">
            <span className="mb-2 block text-sm text-white/60">账号</span>
            <span className="flex h-12 items-center gap-3 rounded border border-white/10 bg-black/28 px-3 focus-within:border-cyanfire/50">
              <UserRound size={17} className="text-cyanfire" aria-hidden="true" />
              <input className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/30" placeholder="username" />
            </span>
          </label>

          <label className="mb-4 block">
            <span className="mb-2 block text-sm text-white/60">昵称</span>
            <span className="flex h-12 items-center gap-3 rounded border border-white/10 bg-black/28 px-3 focus-within:border-cyanfire/50">
              <BadgePlus size={17} className="text-cyanfire" aria-hidden="true" />
              <input className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/30" placeholder="团队里的显示名称" />
            </span>
          </label>

          <label className="mb-5 block">
            <span className="mb-2 block text-sm text-white/60">密码</span>
            <span className="flex h-12 items-center gap-3 rounded border border-white/10 bg-black/28 px-3 focus-within:border-cyanfire/50">
              <KeyRound size={17} className="text-cyanfire" aria-hidden="true" />
              <input type="password" className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/30" placeholder="至少 6 位" />
            </span>
          </label>

          <Link href="/" className="inline-flex h-12 w-full items-center justify-center gap-2 rounded bg-cyanfire px-4 text-sm font-semibold text-black transition hover:shadow-glow">
            完成注册
            <ArrowRight size={17} aria-hidden="true" />
          </Link>

          <p className="mt-5 text-center text-sm text-white/50">
            已有账号？
            <Link href="/login" className="ml-2 text-cyanfire hover:underline">登录</Link>
          </p>
        </form>
      </section>
    </main>
  );
}


