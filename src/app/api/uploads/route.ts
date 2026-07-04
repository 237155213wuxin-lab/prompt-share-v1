import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { getUserBySession } from "@/lib/db";
import { jsonError } from "@/lib/api";

export const runtime = "nodejs";

const allowedTypes: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const user = getUserBySession(cookieStore.get("session")?.value);
  if (!user) return jsonError("未登录。", 401);

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) return jsonError("请选择图片。", 400);
  if (!allowedTypes[file.type]) return jsonError("仅支持 PNG / JPG / WebP。", 400);
  if (file.size > 6 * 1024 * 1024) return jsonError("图片不能超过 6MB。", 400);

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  const filename = `${Date.now()}-${crypto.randomUUID()}.${allowedTypes[file.type]}`;
  const diskPath = path.join(uploadsDir, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(diskPath, buffer);

  return Response.json({ imagePath: `/uploads/${filename}` });
}