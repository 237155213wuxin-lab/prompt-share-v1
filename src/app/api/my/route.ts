import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { serializePrompt } from "@/lib/api";
import { getUserBySession, listMyPrompts } from "@/lib/db";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const user = await getUserBySession(cookieStore.get("session")?.value);
  if (!user) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const url = new URL(request.url);
  const tab = url.searchParams.get("tab") === "favorites" ? "favorites" : "published";
  const prompts = await listMyPrompts(user.id, tab);
  return NextResponse.json({ prompts: prompts.map(serializePrompt), currentUserId: user.id });
}
