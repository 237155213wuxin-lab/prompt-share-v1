import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { jsonError, serializeUser } from "@/lib/api";
import { createSession, getUserByUsername, verifyPassword } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const username = String(body?.username ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (!username || !password) return jsonError("请输入账号和密码");

  const user = await getUserByUsername(username);
  if (!user || !verifyPassword(password, user.passwordHash)) return jsonError("账号或密码不正确", 401);

  const token = await createSession(user.id);
  const cookieStore = await cookies();
  cookieStore.set("session", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return NextResponse.json({ user: serializeUser(user) });
}
