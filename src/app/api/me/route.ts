import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getUserBySession, listUsers, toPublicUser, updateNickname } from "@/lib/db";

export async function GET() {
  const cookieStore = await cookies();
  const user = getUserBySession(cookieStore.get("session")?.value);
  if (!user) return NextResponse.json({ error: "未登录" }, { status: 401 });
  return NextResponse.json({ user: toPublicUser(user), users: listUsers(), authors: listUsers() });
}

export async function PATCH(request: Request) {
  const cookieStore = await cookies();
  const user = getUserBySession(cookieStore.get("session")?.value);
  if (!user) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  try {
    const updated = updateNickname(user.id, String(body.nickname ?? ""));
    return NextResponse.json({ user: toPublicUser(updated), users: listUsers(), authors: listUsers() });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "保存失败" }, { status: 400 });
  }
}