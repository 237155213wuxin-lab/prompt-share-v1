import { Copy, Heart, X } from "lucide-react";
import type { MockPrompt, MockUser } from "@/lib/mock-data";
import { formatDate } from "@/lib/mock-data";

type PromptModalProps = {
  prompt: MockPrompt;
  author?: MockUser;
  favoriteCount: number;
  isFavorited: boolean;
  copied: boolean;
  onClose: () => void;
  onCopy: () => void;
  onToggleFavorite: () => void;
};

export function PromptModal({
  prompt,
  author,
  favoriteCount,
  isFavorited,
  copied,
  onClose,
  onCopy,
  onToggleFavorite,
}: PromptModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 px-3 py-4 backdrop-blur-md sm:items-center sm:px-6" role="dialog" aria-modal="true">
      <button className="absolute inset-0 cursor-default" onClick={onClose} aria-label="关闭详情" />
      <section className="glass-panel relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded sm:rounded-lg">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="min-w-0 text-xs text-white/50">
            <span>{author?.nickname ?? "未知作者"}</span>
            <span className="mx-2 text-white/25">/</span>
            <span>{formatDate(prompt.createdAt)}</span>
          </div>
          <button className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-white/10 bg-white/[0.05] text-white/70 transition hover:border-cyanfire/40 hover:text-cyanfire" onClick={onClose} title="关闭">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className={`grid min-h-0 flex-1 overflow-y-auto ${prompt.imagePath ? "lg:grid-cols-[0.92fr_1.08fr]" : ""}`}>
          {prompt.imagePath ? (
            <div className="relative min-h-64 border-b border-white/10 bg-[#070a0d] lg:min-h-full lg:border-b-0 lg:border-r">
              <img src={prompt.imagePath} alt="" className="h-full max-h-[44vh] w-full object-contain lg:max-h-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            </div>
          ) : null}

          <div className="flex min-h-0 flex-col p-5 sm:p-7">
            <div className="mb-5">
              <h1 className="text-balance text-2xl font-semibold leading-tight text-white sm:text-4xl">{prompt.theme}</h1>
            </div>

            <div className="min-h-48 flex-1 whitespace-pre-wrap rounded border border-white/10 bg-black/25 p-4 text-sm leading-7 text-white/80 sm:text-base">
              {prompt.content}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-white/50">更新于 {formatDate(prompt.updatedAt)}</div>
              <div className="flex items-center gap-2">
                <button className="inline-flex h-10 items-center gap-2 rounded border border-white/10 bg-white/[0.05] px-3 text-sm text-white/75 transition hover:border-cyanfire/40 hover:text-cyanfire" onClick={onCopy}>
                  <Copy size={16} aria-hidden="true" />
                  {copied ? "已复制" : "复制全文"}
                </button>
                <button
                  className={`inline-flex h-10 items-center gap-2 rounded border px-3 text-sm transition ${
                    isFavorited
                      ? "border-cyanfire/50 bg-cyanfire/10 text-cyanfire"
                      : "border-white/10 bg-white/[0.05] text-white/75 hover:border-cyanfire/40 hover:text-cyanfire"
                  }`}
                  onClick={onToggleFavorite}
                >
                  <Heart size={16} fill={isFavorited ? "currentColor" : "none"} aria-hidden="true" />
                  {isFavorited ? "已收藏" : "收藏"} · {favoriteCount}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}


