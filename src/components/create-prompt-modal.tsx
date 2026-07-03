"use client";

import { ImagePlus, X } from "lucide-react";

type CreatePromptModalProps = {
  title?: string;
  submitLabel?: string;
  initialTheme?: string;
  initialContent?: string;
  onClose: () => void;
};

export function CreatePromptModal({
  title = "创建提示词",
  submitLabel = "创建提示词",
  initialTheme = "",
  initialContent = "",
  onClose,
}: CreatePromptModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/68 px-3 py-4 backdrop-blur-lg sm:items-center sm:px-6" role="dialog" aria-modal="true">
      <button className="absolute inset-0 cursor-default" onClick={onClose} aria-label="关闭弹窗" />
      <section className="glass-panel solid-glass reveal-up relative max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-[36px]">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <h2 className="title-gradient truncate text-2xl font-extrabold tracking-tight">{title}</h2>
          </div>
          <button className="spring-button flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.12] text-white/62 hover:bg-white hover:text-black" onClick={onClose} title="关闭">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form className="grid max-h-[calc(92vh-76px)] gap-5 overflow-y-auto p-5 lg:grid-cols-[1fr_300px]">
          <div className="space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm text-white/42">主题</span>
              <input defaultValue={initialTheme} className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.12] px-3 text-white outline-none placeholder:text-white/24 focus:border-cyan-200/35" placeholder="给提示词起一个清楚的标题" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-white/42">提示词正文</span>
              <textarea defaultValue={initialContent} className="min-h-72 w-full resize-y rounded-2xl border border-white/10 bg-white/[0.12] p-3 leading-7 text-white outline-none placeholder:text-white/24 focus:border-cyan-200/35" placeholder="写下完整提示词正文..." />
            </label>
          </div>

          <aside className="flex h-full min-h-[360px]">
            <div className="flex min-h-full w-full flex-col items-center justify-center rounded-[28px] border border-dashed border-cyan-100/12 bg-white/[0.1] p-5 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.12] text-cyan-100/72">
                <ImagePlus size={24} aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-white/78">上传参考图</p>
              <p className="mt-2 text-xs leading-5 text-white/34">支持 PNG / JPG / WebP 参考图。</p>
              <button type="button" className="spring-button mt-4 h-10 rounded-full bg-white/[0.1] px-4 text-sm text-white/54 hover:bg-white hover:text-black">选择图片</button>
            </div>
          </aside>

          <div className="flex justify-center lg:col-span-2">
            <button type="button" className="spring-button cta-gradient inline-flex h-11 w-full max-w-[280px] items-center justify-center rounded-full px-4 text-sm font-semibold">
              {submitLabel}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
