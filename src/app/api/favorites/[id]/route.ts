import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getUserBySession, setFavorite } from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  const cookieStore = await cookies();
  const user = await getUserBySession(cookieStore.get("session")?.value);
  if (!user) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const { id } = await params;
  await setFavorite(user.id, id, true);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: Params) {
  const cookieStore = await cookies();
  const user = await getUserBySession(cookieStore.get("session")?.value);
  if (!user) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const { id } = await params;
  await setFavorite(user.id, id, false);
  return NextResponse.json({ ok: true });
}
