import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { jsonError, serializePrompt, serializeUser } from "@/lib/api";
import { createPrompt, getUserBySession, listPrompts, listUsers } from "@/lib/db";
import type { SortMode } from "@/lib/types";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const user = await getUserBySession(cookieStore.get("session")?.value);
  if (!user) return jsonError("未登录", 401);

  const { searchParams } = new URL(request.url);
  const sort = (searchParams.get("sort") as SortMode | null) ?? "latest";

  const prompts = await listPrompts({
    currentUserId: user.id,
    query: searchParams.get("query") ?? "",
    authorId: searchParams.get("authorId") ?? "all",
    scope: searchParams.get("scope") ?? undefined,
    sort,
  });

  const authorIds = new Set(prompts.map((prompt) => prompt.authorId));
  const users = (await listUsers()).filter((item) => authorIds.has(item.id) && !item.nickname.includes("?"));

  return NextResponse.json({
    prompts: prompts.map((prompt) => serializePrompt(prompt, user.id)),
    users: users.map(serializeUser),
    currentUserId: user.id,
  });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const user = await getUserBySession(cookieStore.get("session")?.value);
  if (!user) return jsonError("未登录", 401);

  const body = await request.json().catch(() => ({}));

  try {
    const prompt = await createPrompt({
      theme: String(body.theme ?? ""),
      content: String(body.content ?? ""),
      imagePath: typeof body.imagePath === "string" ? body.imagePath : null,
      authorId: user.id,
    });

    return NextResponse.json({ prompt: serializePrompt(prompt, user.id) }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "创建失败";
    return jsonError(message, 400);
  }
}
