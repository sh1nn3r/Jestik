"use client";

import Image from "next/image";
import { useState } from "react";

export default function Gallery({ images, alt, representative = false }: { images: string[]; alt: string; representative?: boolean }) {
  const [i, setI] = useState(0);
  if (!images.length)
    return (
      <div className="flex aspect-square items-center justify-center rounded-3xl bg-cc-photo text-cc-muted/40">
        <svg viewBox="0 0 24 24" className="h-20 w-20" fill="none" stroke="currentColor" strokeWidth="0.8"><circle cx="12" cy="12" r="7" /><path d="M9 3h6l-1 2h-4zM9 21h6l-1-2h-4zM12 8v4l2.5 1.5" /></svg>
      </div>
    );
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-cc-photo">
        <Image src={images[i]} alt={alt} fill priority sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
        {representative && <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs text-white backdrop-blur">Representative photo</span>}
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.slice(0, 5).map((src, k) => (
            <button key={src} onClick={() => setI(k)} className={`relative aspect-square overflow-hidden rounded-xl bg-cc-photo ring-2 transition ${k === i ? "ring-cc-primary" : "ring-transparent hover:ring-cc-border"}`} aria-label={`Photo ${k + 1}`}>
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
