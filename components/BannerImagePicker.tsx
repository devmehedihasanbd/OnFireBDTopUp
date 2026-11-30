"use client";

import { useRef, useState } from "react";

/**
 * Banner image field for the admin banners form: a text input for an
 * image URL or data-URL, plus a file picker that compresses the chosen
 * photo in the browser (max 1200px wide, JPEG) and fills the input.
 */
export default function BannerImagePicker({
  inputId,
  defaultValue,
}: {
  inputId: string;
  defaultValue: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function compressToDataUrl(file: File): Promise<string> {
    const bitmap = await createImageBitmap(file);
    const maxW = 1200;
    const scale = Math.min(1, maxW / bitmap.width);
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(bitmap, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.82);
  }

  async function onPick(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) {
      setMessage("শুধু ছবির ফাইল (PNG / JPG / WebP) বেছে নিন।");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const dataUrl = await compressToDataUrl(file);
      if (inputRef.current) inputRef.current.value = dataUrl;
      setPreview(dataUrl);
    } catch {
      setMessage("ছবি পড়া যায়নি — অন্য একটি ছবি চেষ্টা করুন।");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        id={inputId}
        name="image"
        defaultValue={defaultValue}
        placeholder="ছবির URL দিন, অথবা নিচে থেকে আপলোড করুন — খালি রাখলে আগুন-থিমের ডিজাইন দেখাবে"
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          {busy ? "ছবি তৈরি হচ্ছে…" : "ছবি আপলোড করুন"}
        </button>
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt=""
            className="h-16 w-28 rounded-lg object-cover ring-1 ring-white/15"
          />
        )}
      </div>
      {message && <p className="mt-2 text-sm text-brand-400">{message}</p>}
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => void onPick(e.target.files?.[0])}
      />
    </div>
  );
}
