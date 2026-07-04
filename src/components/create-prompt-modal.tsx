"use client";

import { ChangeEvent, FormEvent, KeyboardEvent, useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";

type PromptFormValues = {
  theme: string;
  content: string;
  imagePath?: string | null;
};

type CreatePromptModalProps = {
  title?: string;
  submitLabel?: string;
  initialTheme?: string;
  initialContent?: string;
  initialImagePath?: string | null;
  onClose: () => void;
  onSubmit: (values: PromptFormValues) => Promise<void>;
};

async function readApiError(response: Response, fallback: string) {
  const body = await response.json().catch(() => null);
  return String(body?.error ?? fallback);
}

export function CreatePromptModal({
  title = "创建提示词",
  submitLabel = "创建提示词",
  initialTheme = "",
  initialContent = "",
  initialImagePath = null,
  onClose,
  onSubmit,
}: CreatePromptModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [theme, setTheme] = useState(initialTheme);
  const [content, setContent] = useState(initialContent);
  const [imagePath, setImagePath] = useState<string | null>(initialImagePath);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  function openFilePicker() {
    if (!isUploading) fileInputRef.current?.click();
  }

  function handleUploadKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openFilePicker();
    }
  }

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/uploads", { method: "POST", body: formData });
      if (!response.ok) throw new Error(await readApiError(response, "上传失败，请稍后重试。"));
      const body = (await response.json()) as { imagePath: string };
      setImagePath(body.imagePath);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "上传失败，请稍后重试。");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit({ theme, content, imagePath });
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "保存失败，请稍后重试。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/68 px-3 py-4 backdrop-blur-lg sm:items-center sm:px-6" role="dialog" aria-modal="true">
      <button className="absolute inset-0 cursor-default" onClick={onClose} aria-label="关闭弹窗" />
      <section className="glass-panel solid-glass reveal-up relative max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-[36px]">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <h2 className="title-gradient truncate text-2xl font-extrabold">{title}</h2>
          </div>
          <button className="spring-button flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.12] text-white/62 hover:bg-white hover:text-black" onClick={onClose} title="关闭">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid max-h-[calc(92vh-76px)] gap-5 overflow-y-auto p-5 lg:grid-cols-[1fr_300px]">
          <div className="space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm text-white/42">标题</span>
              <input value={theme} onChange={(event) => setTheme(event.target.value)} className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.12] px-3 text-white outline-none placeholder:text-white/24 focus:border-cyan-200/35" placeholder="给提示词起一个清晰的标题" maxLength={80} />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-white/42">提示词</span>
              <textarea value={content} onChange={(event) => setContent(event.target.value)} className="min-h-72 w-full resize-y rounded-2xl border border-white/10 bg-white/[0.12] p-3 leading-7 text-white outline-none placeholder:text-white/24 focus:border-cyan-200/35" placeholder="写下完整提示词正文..." maxLength={8000} />
            </label>
            {error ? <p className="rounded-2xl bg-red-400/12 px-3 py-2 text-sm text-red-100">{error}</p> : null}
          </div>

          <aside className="flex h-full min-h-[360px]">
            <div
              role="button"
              tabIndex={0}
              onClick={openFilePicker}
              onKeyDown={handleUploadKeyDown}
              className="relative flex min-h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[28px] border border-dashed border-cyan-100/25 bg-white/[0.1] p-5 text-center transition hover:border-cyan-100/45 hover:bg-white/[0.13] focus:outline-none focus:ring-2 focus:ring-cyan-200/35"
            >
              <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageChange} className="hidden" />
              {imagePath ? (
                <>
                  <img src={imagePath} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-black/0 transition hover:bg-black/10" />
                  <div className="absolute right-3 top-3 z-10 flex gap-2">
                    <button type="button" disabled={isUploading} onClick={(event) => { event.stopPropagation(); openFilePicker(); }} className="spring-button h-9 rounded-full bg-black/56 px-3 text-xs font-semibold text-white/82 backdrop-blur-xl hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-60">更换</button>
                    <button type="button" onClick={(event) => { event.stopPropagation(); setImagePath(null); }} className="spring-button h-9 rounded-full bg-black/56 px-3 text-xs font-semibold text-white/82 backdrop-blur-xl hover:bg-white hover:text-black">移除</button>
                  </div>
                  {isUploading ? <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/46 text-sm font-semibold text-white"><Loader2 size={18} className="mr-2 animate-spin" aria-hidden="true" />上传中...</div> : null}
                </>
              ) : (
                <div className="relative z-10 flex flex-col items-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.12] text-cyan-100/72">
                    {isUploading ? <Loader2 size={24} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={24} aria-hidden="true" />}
                  </div>
                  <p className="text-sm font-semibold text-white/78">{isUploading ? "上传中..." : "点击上传参考图"}</p>
                  <p className="mt-2 text-xs leading-5 text-white/34">支持 PNG / JPG / WebP</p>
                </div>
              )}
            </div>
          </aside>

          <div className="flex justify-center lg:col-span-2">
            <button type="submit" disabled={isSubmitting || isUploading} className="spring-button cta-gradient inline-flex h-11 w-full max-w-[280px] items-center justify-center rounded-full px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60">
              {isSubmitting ? "保存中..." : submitLabel}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}