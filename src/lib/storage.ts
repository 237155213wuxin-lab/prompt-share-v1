import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { isSupabaseConfigured } from "@/lib/db";

const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "");
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucket = process.env.SUPABASE_STORAGE_BUCKET || "prompt-images";

export async function saveUploadedImage(filename: string, contentType: string, buffer: Buffer) {
  if (isSupabaseConfigured()) {
    if (!supabaseUrl || !supabaseKey) throw new Error("Supabase 环境变量未配置");
    const objectPath = encodeURIComponent(filename);
    const response = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}`, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        "Content-Type": contentType,
        "x-upsert": "false",
      },
      body: buffer as unknown as BodyInit,
    });

    if (!response.ok) {
      const message = await response.text().catch(() => response.statusText);
      throw new Error(message || "上传失败");
    }

    return `${supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`;
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  const diskPath = path.join(uploadsDir, filename);
  await writeFile(diskPath, buffer);
  return `/uploads/${filename}`;
}