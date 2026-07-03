import { Copy, Heart, X } from "lucide-react";
import type { MockPrompt, MockUser } from "@/lib/mock-data";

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

function getUserLabel(author?: MockUser) {
  return author?.username ? `@${author.username}` : "@unknown";
}

export function PromptModal({ prompt, author, favoriteCount, isFavorited, copied, onClose, onCopy, onToggleFavorite }: PromptModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/68 px-3 py-4 backdrop-blur-lg sm:items-center sm:px-6" role="dialog" aria-modal="true">
      <button className="absolute inset-0 cursor-default" onClick={onClose} aria-label="关闭详情" />
      <section className="glass-panel solid-glass reveal-up relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[36px]">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="min-w-0 text-sm font-semibold text-cyan-100">{getUserLabel(author)}</div>
          <button className="spring-button flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.08] text-white/62 hover:bg-white hover:text-black" onClick={onClose} title="关闭">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className={`grid min-h-0 flex-1 overflow-y-auto ${prompt.imagePath ? "lg:grid-cols-[0.95fr_1.05fr]" : ""}`}>
          {prompt.imagePath ? (
            <div className="relative min-h-64 border-b border-white/10 bg-black/26 p-4 lg:min-h-full lg:border-b-0 lg:border-r lg:border-white/10">
              <img src={prompt.imagePath} alt="" className="h-full max-h-[44vh] w-full rounded-[28px] object-contain lg:max-h-none" />
            </div>
          ) : null}

          <div className="flex min-h-0 flex-col p-6 sm:p-8">
            <div className="mb-5">
              <h1 className="title-gradient text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{prompt.theme}</h1>
            </div>
            <div className="min-h-48 flex-1 whitespace-pre-wrap rounded-[28px] border border-white/10 bg-white/[0.065] p-4 text-sm leading-7 text-white/74 sm:text-base">
              {prompt.content}
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <button className="spring-button inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.08] text-white/70 hover:bg-white hover:text-black" onClick={onCopy} title="复制提示词正文" aria-label="复制提示词正文">
                <Copy size={16} aria-hidden="true" />
              </button>
              <button className={`spring-button inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm ${isFavorited ? "cta-gradient" : "border border-white/10 bg-white/[0.08] text-white/70 hover:bg-white hover:text-black"}`} onClick={onToggleFavorite}>
                <Heart size={16} fill={isFavorited ? "currentColor" : "none"} aria-hidden="true" />
                {isFavorited ? "已收藏" : "收藏"} / {favoriteCount}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

