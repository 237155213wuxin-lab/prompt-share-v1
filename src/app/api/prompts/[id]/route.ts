import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { jsonError, serializePrompt } from "@/lib/api";
import { deletePrompt, getUserBySession, updatePrompt } from "@/lib/db";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const cookieStore = await cookies();
  const user = await getUserBySession(cookieStore.get("session")?.value);
  if (!user) return jsonError("未登录", 401);

  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));

  try {
    const prompt = await updatePrompt({
      id,
      theme: String(body.theme ?? ""),
      content: String(body.content ?? ""),
      imagePath: typeof body.imagePath === "string" ? body.imagePath : undefined,
      userId: user.id,
    });

    return NextResponse.json({ prompt: serializePrompt(prompt, user.id) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "更新失败";
    const status = message.includes("不存在") ? 404 : message.includes("只能") ? 403 : 400;
    return jsonError(message, status);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  return PATCH(request, context);
}

export async function DELETE(_request: Request, context: RouteContext) {
  const cookieStore = await cookies();
  const user = await getUserBySession(cookieStore.get("session")?.value);
  if (!user) return jsonError("未登录", 401);

  const { id } = await context.params;

  try {
    await deletePrompt(id, user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "删除失败";
    const status = message.includes("不存在") ? 404 : message.includes("只能") ? 403 : 400;
    return jsonError(message, status);
  }
}
