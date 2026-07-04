import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { jsonError, serializeUser } from "@/lib/api";
import { createSession, createUser } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const username = String(body?.username ?? "").trim();
  const nickname = String(body?.nickname ?? "").trim();
  const password = String(body?.password ?? "");

  try {
    const user = await createUser(username, nickname, password);
    const token = await createSession(user.id);
    const cookieStore = await cookies();
    cookieStore.set("session", token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return NextResponse.json({ user: serializeUser(user) }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "注册失败";
    const status = message.includes("已存在") ? 409 : 400;
    return jsonError(message, status);
  }
}
