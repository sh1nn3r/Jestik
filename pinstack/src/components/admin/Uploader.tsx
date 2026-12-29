"use client";

import { useRef, useState } from "react";
import { uploadPhoto } from "@/lib/admin-actions";

/** Downscales a photo in the browser to at most `max` px on its long side, as JPEG. */
async function shrink(file: File, max = 2000): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Could not read photo"))), "image/jpeg", 0.86));
}

export default function Uploader({ ticker }: { ticker: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<{ done: number; total: number } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [over, setOver] = useState(false);

  async function run(files: FileList | File[]) {
    const list = [...files].filter((f) => f.type.startsWith("image/") || /\.(heic|heif|jpe?g|png|webp)$/i.test(f.name));
    if (!list.length) return;
    setErrors([]);
    setBusy({ done: 0, total: list.length });
    const errs: string[] = [];
    for (const [i, f] of list.entries()) {
      try {
        const blob = await shrink(f);
        const form = new FormData();
        form.append("file", new File([blob], "photo.jpg", { type: "image/jpeg" }));
        const r = await uploadPhoto(ticker, form);
        if (!r.ok) errs.push(`${f.name}: ${r.error}`);
      } catch (e) {
        errs.push(`${f.name}: ${e instanceof Error ? e.message : "upload failed"}`);
      }
      setBusy({ done: i + 1, total: list.length });
    }
    setErrors(errs);
    setBusy(null);
    if (input.current) input.current.value = "";
  }

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); run(e.dataTransfer.files); }}
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${over ? "border-cc-ink bg-cc-accent" : "border-cc-border bg-white"}`}
      >
        <svg viewBox="0 0 24 24" className="h-9 w-9 text-cc-muted" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 16v3h16v-3M12 4v11M7 9l5-5 5 5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {busy ? (
          <>
            <p className="mt-3 font-medium">Uploading {busy.done} of {busy.total}…</p>
            <div className="mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-cc-secondary"><div className="h-full bg-cc-ink transition-all" style={{ width: `${(busy.done / busy.total) * 100}%` }} /></div>
          </>
        ) : (
          <>
            <p className="mt-3 font-medium">Drop photos here</p>
            <p className="text-sm text-cc-muted">or choose from your phone or computer. Several at once is fine.</p>
            <button type="button" onClick={() => input.current?.click()} className="mt-4 rounded-full bg-cc-ink px-5 py-2.5 text-sm font-medium text-white">Choose photos</button>
          </>
        )}
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files && run(e.target.files)} />
      </div>
      {errors.length > 0 && <ul className="mt-3 space-y-1 text-sm text-red-600">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
    </div>
  );
}
