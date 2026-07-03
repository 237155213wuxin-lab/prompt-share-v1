"use client";

import { ImagePlus, Save, X } from "lucide-react";

type CreatePromptModalProps = {
  title?: string;
  eyebrow?: string;
  submitLabel?: string;
  initialTheme?: string;
  initialContent?: string;
  onClose: () => void;
};

export function CreatePromptModal({
  title = "创建提示词",
  eyebrow = "CREATE PROMPT",
  submitLabel = "保存提示词",
  initialTheme = "",
  initialContent = "",
  onClose,
}: CreatePromptModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/72 px-3 py-4 backdrop-blur-md sm:items-center sm:px-6" role="dialog" aria-modal="true">
      <button className="absolute inset-0 cursor-default" onClick={onClose} aria-label="关闭弹窗" />
      <section className="glass-panel relative max-h-[92vh] w-full max-w-5xl overflow-hidden rounded sm:rounded-lg">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="text-xs text-cyanfire/80">{eyebrow}</p>
            <h2 className="mt-1 truncate text-lg font-semibold text-white sm:text-xl">{title}</h2>
          </div>
          <button
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-white/10 bg-white/[0.05] text-white/70 transition hover:border-cyanfire/40 hover:text-cyanfire"
            onClick={onClose}
            title="关闭"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form className="grid max-h-[calc(92vh-64px)] gap-5 overflow-y-auto p-4 sm:p-5 lg:grid-cols-[1fr_300px]">
          <div className="space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm text-white/60">主题</span>
              <input
                defaultValue={initialTheme}
                className="h-12 w-full rounded border border-white/10 bg-black/30 px-3 text-white outline-none placeholder:text-white/30 focus:border-cyanfire/50"
                placeholder="给提示词起一个清楚的标题"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-white/60">提示词正文</span>
              <textarea
                defaultValue={initialContent}
                className="min-h-72 w-full resize-y rounded border border-white/10 bg-black/30 p-3 leading-7 text-white outline-none placeholder:text-white/30 focus:border-cyanfire/50"
                placeholder="写下完整提示词正文..."
              />
            </label>
          </div>

          <aside className="space-y-4">
            <div className="rounded border border-dashed border-white/15 bg-white/[0.04] p-5 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded border border-cyanfire/25 bg-black/30 text-cyanfire">
                <ImagePlus size={24} aria-hidden="true" />
              </div>
              <p className="text-sm font-medium text-white">上传封面图</p>
              <p className="mt-2 text-xs leading-5 text-white/50">支持 PNG / JPG / WebP 参考图。</p>
              <button
                type="button"
                className="mt-4 h-10 rounded border border-white/10 bg-white/[0.05] px-4 text-sm text-white/70 transition hover:border-cyanfire/40 hover:text-cyanfire"
              >
                选择图片
              </button>
            </div>

            <button type="button" className="inline-flex h-12 w-full items-center justify-center gap-2 rounded bg-cyanfire px-4 text-sm font-semibold text-black transition hover:shadow-glow">
              <Save size={17} aria-hidden="true" />
              {submitLabel}
            </button>
          </aside>
        </form>
      </section>
    </div>
  );
}