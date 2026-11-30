"use client";

import { useRef, useState } from "react";

/**
 * Profile picture editor on the account page. The user picks a photo;
 * it is compressed in the browser (max 256px, JPEG) and saved as a
 * data-URL on the Customer row via /api/auth/avatar. A future
 * Facebook/Google photo URL plugs into the same field.
 */
export default function AvatarEditor({
  name,
  initialAvatar,
}: {
  name: string;
  initialAvatar: string | null;
}) {
  const [avatar, setAvatar] = useState<string | null>(initialAvatar);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const initial = name.trim().charAt(0).toUpperCase() || "O";

  async function compressToDataUrl(file: File): Promise<string> {
    const bitmap = await createImageBitmap(file);
    const size = 256;
    const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(bitmap, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.8);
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
      const res = await fetch("/api/auth/avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUrl }),
      });
      const json = (await res.json()) as { ok?: boolean };
      if (res.ok && json.ok) {
        setAvatar(dataUrl);
        setMessage("প্রোফাইল ছবি সংরক্ষণ করা হয়েছে।");
      } else {
        setMessage("ছবি সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন।");
      }
    } catch {
      setMessage("ছবি পড়া যায়নি — অন্য একটি ছবি চেষ্টা করুন।");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function onRemove() {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/auth/avatar", { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean };
      if (res.ok && json.ok) {
        setAvatar(null);
        setMessage("প্রোফাইল ছবি সরিয়ে দেওয়া হয়েছে।");
      } else {
        setMessage("ছবি সরানো যায়নি — আবার চেষ্টা করুন।");
      }
    } catch {
      setMessage("ছবি সরানো যায়নি — আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-stone-900/60 p-5">
      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full ring-2 ring-orange-500/60">
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} alt={name} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-400 via-orange-500 to-orange-700 text-3xl font-black text-white">
            {initial}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-white">প্রোফাইল ছবি</p>
        <p className="mt-0.5 text-sm text-stone-400">
          ছবি দিলে হেডারে আপনার ছবি দেখাবে; না দিলে নামের প্রথম অক্ষর দেখাবে।
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className="rounded-full bg-orange-500 px-4 py-2 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-50"
          >
            {busy ? "সংরক্ষণ হচ্ছে…" : avatar ? "ছবি বদলান" : "ছবি যোগ করুন"}
          </button>
          {avatar && (
            <button
              type="button"
              disabled={busy}
              onClick={onRemove}
              className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold text-stone-300 hover:bg-white/5 disabled:opacity-50"
            >
              ছবি সরান
            </button>
          )}
        </div>
        {message && <p className="mt-2 text-sm text-orange-300">{message}</p>}
      </div>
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
