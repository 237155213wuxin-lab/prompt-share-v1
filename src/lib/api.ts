import { NextResponse } from "next/server";
import type { AppUser, PromptListItem } from "@/lib/types";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function serializeUser<T extends { id: string; username: string; nickname: string }>(user: T): AppUser {
  return {
    id: user.id,
    username: user.username,
    nickname: user.nickname,
  };
}

type AnyPromptRecord = {
  id: string;
  theme: string;
  content: string;
  imagePath?: string | null;
  image_path?: string | null;
  authorId?: string;
  author_id?: string;
  createdAt?: Date | string;
  created_at?: string;
  updatedAt?: Date | string;
  updated_at?: string;
  author?: AppUser;
  authorUsername?: string;
  authorNickname?: string;
  favoriteCount?: number;
  isFavorited?: number | boolean;
  favorites?: { userId: string }[];
  _count?: { favorites: number };
};

function toIsoString(value: Date | string | undefined) {
  if (!value) return new Date().toISOString();
  return value instanceof Date ? value.toISOString() : value;
}

export function serializePrompt(prompt: AnyPromptRecord, userId: string | number = ""): PromptListItem {
  const authorId = prompt.authorId ?? prompt.author_id ?? prompt.author?.id ?? "";
  const favoriteCount = prompt._count?.favorites ?? Number(prompt.favoriteCount ?? 0);
  const currentUserId = typeof userId === "string" ? userId : "";
  const isFavorited = prompt.favorites ? prompt.favorites.some((favorite) => favorite.userId === currentUserId) : Boolean(prompt.isFavorited);

  return {
    id: prompt.id,
    theme: prompt.theme,
    content: prompt.content,
    imagePath: prompt.imagePath ?? prompt.image_path ?? null,
    authorId,
    createdAt: toIsoString(prompt.createdAt ?? prompt.created_at),
    updatedAt: toIsoString(prompt.updatedAt ?? prompt.updated_at),
    author: prompt.author ?? {
      id: authorId,
      username: prompt.authorUsername ?? "unknown",
      nickname: prompt.authorNickname ?? "Unknown",
    },
    favoriteCount,
    isFavorited,
  };
}