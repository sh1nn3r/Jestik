"use client";

import Image from "next/image";
import { useTransition } from "react";
import { deletePhoto, movePhoto } from "@/lib/admin-actions";
import type { UploadedPhoto } from "@/lib/photos";

export default function PhotoGrid({ ticker, photos }: { ticker: string; photos: UploadedPhoto[] }) {
  const [pending, start] = useTransition();
  if (!photos.length) return <p className="text-sm text-cc-muted">No uploaded photos yet.</p>;
  const btn = "rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium shadow-sm hover:bg-white disabled:opacity-50";
  return (
    <div className={`grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 ${pending ? "opacity-60" : ""}`}>
      {photos.map((p, i) => (
        <div key={p.id} className="group relative aspect-square overflow-hidden rounded-xl bg-cc-photo">
          <Image src={p.url} alt="" fill sizes="(min-width:1024px) 20vw, 45vw" className="object-cover" />
          {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-cc-ink px-2.5 py-1 text-xs text-white">Main photo</span>}
          <div className="absolute inset-x-2 bottom-2 flex flex-wrap gap-1.5">
            {i > 0 && <button disabled={pending} className={btn} onClick={() => start(() => movePhoto(ticker, p.id, 0))}>Make main</button>}
            {i > 0 && <button disabled={pending} className={btn} onClick={() => start(() => movePhoto(ticker, p.id, -1))} aria-label="Move earlier">←</button>}
            {i < photos.length - 1 && <button disabled={pending} className={btn} onClick={() => start(() => movePhoto(ticker, p.id, 1))} aria-label="Move later">→</button>}
            <button disabled={pending} className={`${btn} ml-auto text-red-600`} onClick={() => confirm("Delete this photo?") && start(() => deletePhoto(p.id))}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
