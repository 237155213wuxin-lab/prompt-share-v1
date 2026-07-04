import { Copy, Heart, Pencil, Trash2 } from "lucide-react";
import type { AppUser, PromptListItem } from "@/lib/types";

type PromptCardProps = {
  prompt: PromptListItem;
  author?: AppUser;
  favoriteCount: number;
  isFavorited: boolean;
  copied: boolean;
  canEdit?: boolean;
  onOpen: () => void;
  onCopy: () => void;
  onToggleFavorite: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

const aspectClasses = ["aspect-[4/5]", "aspect-[1/1]", "aspect-[3/4]", "aspect-[5/6]", "aspect-[4/6]"];

function getAspect(id: string) {
  const last = id.charCodeAt(id.length - 1);
  return aspectClasses[last % aspectClasses.length];
}

function getUserLabel(author?: AppUser) {
  return author?.nickname ? `@${author.nickname}` : "@unknown";
}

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
  onDelete,
}: PromptCardProps) {
  const userLabel = getUserLabel(author);

  return (
    <article className={`group mb-5 break-inside-avoid overflow-hidden rounded-[28px] bg-white/[0.058] shadow-[0_18px_70px_rgba(0,0,0,0.45)] backdrop-blur-2xl transition duration-300 hover:-translate-y-1.5 hover:bg-white/[0.095] hover:shadow-[0_30px_95px_rgba(70,135,235,0.24)] ${prompt.imagePath ? "" : "pt-1"}`}>
      {prompt.imagePath ? (
        <button className="block w-full text-left" onClick={onOpen}>
          <div className={`relative overflow-hidden bg-white/[0.04] ${getAspect(prompt.id)}`}>
            <img src={prompt.imagePath} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035] group-hover:brightness-[0.62]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/76 via-black/10 to-transparent opacity-45 transition duration-300 group-hover:opacity-86" />
            <span className="absolute left-4 top-4 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-cyan-100 shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-md transition group-hover:bg-cyan-100 group-hover:text-black">
              {userLabel}
            </span>
          </div>
        </button>
      ) : null}

      <div className={prompt.imagePath ? "p-4" : "p-5"}>
        {!prompt.imagePath ? <p className="mb-3 text-xs font-semibold text-cyan-100">{userLabel}</p> : null}
        <button className="w-full text-left" onClick={onOpen}>
          <h2 className="text-balance text-xl font-extrabold leading-snug tracking-tight text-white">{prompt.theme}</h2>
        </button>
        <button className="line-clamp-4 mt-2 w-full text-left text-sm font-normal leading-6 text-white/50 transition group-hover:text-white/72" onClick={onOpen}>
          {prompt.content}
        </button>

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-white/8 pt-4 text-xs text-white/46">
          {canEdit ? (
            <>
              <button className="spring-button inline-flex h-9 items-center gap-1.5 rounded-full bg-white/[0.08] px-3 text-white/72 backdrop-blur-md group-hover:bg-white group-hover:text-black hover:bg-white hover:text-black" onClick={onEdit} title="编辑提示词">
                <Pencil size={15} aria-hidden="true" />
                <span>编辑</span>
              </button>
              <button className="spring-button inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-white/72 backdrop-blur-md group-hover:bg-white group-hover:text-black hover:bg-white hover:text-black" onClick={onDelete} title="删除提示词" aria-label="删除提示词">
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </>
          ) : null}
          <button className="spring-button inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-white/72 backdrop-blur-md group-hover:bg-white group-hover:text-black hover:bg-white hover:text-black" onClick={onCopy} title="复制提示词正文" aria-label="复制提示词正文">
            <Copy size={15} aria-hidden="true" />
          </button>
          <button
            className={`spring-button inline-flex h-9 items-center gap-1.5 rounded-full px-3 backdrop-blur-md ${
              isFavorited ? "cta-gradient" : "bg-white/[0.08] text-white/72 group-hover:bg-white group-hover:text-black hover:bg-white hover:text-black"
            }`}
            onClick={onToggleFavorite}
            title={isFavorited ? "取消收藏" : "收藏"}
          >
            <Heart size={15} fill={isFavorited ? "currentColor" : "none"} aria-hidden="true" />
            <span>{favoriteCount}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
