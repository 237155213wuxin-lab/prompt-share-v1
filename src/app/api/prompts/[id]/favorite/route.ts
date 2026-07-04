import { NextResponse } from "next/server";

export function POST() {
  return NextResponse.json({ error: "请使用 /api/favorites/[id]" }, { status: 410 });
}

export function DELETE() {
  return NextResponse.json({ error: "请使用 /api/favorites/[id]" }, { status: 410 });
}
