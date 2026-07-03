import { Copy, Heart, Pencil } from "lucide-react";
import type { MockPrompt, MockUser } from "@/lib/mock-data";
import { formatDate } from "@/lib/mock-data";

type PromptCardProps = {
  prompt: MockPrompt;
  author?: MockUser;
  favoriteCount: number;
  isFavorited: boolean;
  copied: boolean;
  canEdit?: boolean;
  onOpen: () => void;
  onCopy: () => void;
  onToggleFavorite: () => void;
  onEdit?: () => void;
};

export function PromptCard({
  prompt,
  author,
  favoriteCount,
  isFavorited,
  copied,
  canEdit = false,
  onOpen,
  onCopy,
  onToggleFavorite,
  onEdit,
}: PromptCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded border border-white/10 bg-white/[0.045] shadow-[0_20px_70px_rgba(0,0,0,0.22)] transition duration-300 hover:-translate-y-1 hover:border-cyanfire/40 hover:bg-white/[0.07] hover:shadow-glow">
      <button className="block w-full text-left" onClick={onOpen}>
        <div className="relative aspect-[16/10] overflow-hidden border-b border-white/10 bg-[#070a0d]">
          {prompt.imagePath ? (
            <>
              <img src={prompt.imagePath} alt="" className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.02]" />
              <div className="absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/35" />
            </>
          ) : (
            <div className="h-full w-full bg-[radial-gradient(circle_at_22%_20%,rgba(38,246,255,0.10),transparent_30%),radial-gradient(circle_at_76%_42%,rgba(255,255,255,0.06),transparent_26%),linear-gradient(135deg,rgba(255,255,255,0.035),rgba(255,255,255,0.01))]" />
          )}
        </div>
      </button>

      <div className="flex flex-1 flex-col space-y-4 p-4">
        <button className="w-full text-left" onClick={onOpen}>
          <h2 className="text-balance text-xl font-semibold leading-tight text-white">{prompt.theme}</h2>
        </button>

        <button className="line-clamp-4 min-h-24 w-full text-left text-sm leading-6 text-white/64 transition group-hover:text-white/88" onClick={onOpen}>
          {prompt.content}
        </button>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-white/50">
          <div className="min-w-0 transition group-hover:text-white/70">
            <span className="block truncate text-white/70">{author?.nickname ?? "未知作者"}</span>
            <span>{formatDate(prompt.createdAt)}</span>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {canEdit ? (
              <button
                className="inline-flex h-9 items-center gap-1.5 rounded border border-white/10 bg-white/[0.04] px-2.5 text-white/70 transition group-hover:border-cyanfire/30 group-hover:text-white hover:border-cyanfire/50 hover:text-cyanfire"
                onClick={onEdit}
                title="编辑提示词"
              >
                <Pencil size={15} aria-hidden="true" />
                <span>编辑</span>
              </button>
            ) : null}
            <button
              className="inline-flex h-9 items-center gap-1.5 rounded border border-white/10 bg-white/[0.04] px-2.5 text-white/70 transition group-hover:border-cyanfire/30 group-hover:text-white hover:border-cyanfire/50 hover:text-cyanfire"
              onClick={onCopy}
              title="复制提示词正文"
            >
              <Copy size={15} aria-hidden="true" />
              <span>{copied ? "已复制" : "复制"}</span>
            </button>
            <button
              className={`inline-flex h-9 items-center gap-1.5 rounded border px-2.5 transition ${
                isFavorited
                  ? "border-cyanfire/50 bg-cyanfire/10 text-cyanfire group-hover:bg-cyanfire/15"
                  : "border-white/10 bg-white/[0.04] text-white/70 group-hover:border-cyanfire/30 group-hover:text-white hover:border-cyanfire/50 hover:text-cyanfire"
              }`}
              onClick={onToggleFavorite}
              title={isFavorited ? "取消收藏" : "收藏"}
            >
              <Heart size={15} fill={isFavorited ? "currentColor" : "none"} aria-hidden="true" />
              <span>{favoriteCount}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}