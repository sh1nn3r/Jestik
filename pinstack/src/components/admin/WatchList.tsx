"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

export interface AdminRow {
  ticker: string;
  label: string;
  reference: string;
  sales: number;
  uploaded: number;
  store: number;
  thumb: string | null;
}

export default function WatchList({ rows }: { rows: AdminRow[] }) {
  const [filter, setFilter] = useState<"missing" | "all">("missing");
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const n = q.toLowerCase().replace(/\s+/g, "");
    return rows
      .filter((r) => filter === "all" || r.uploaded + r.store === 0)
      .filter((r) => !n || `${r.label}${r.reference}`.toLowerCase().replace(/\s+/g, "").includes(n));
  }, [rows, filter, q]);
  const missing = rows.filter((r) => r.uploaded + r.store === 0).length;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-full border border-cc-border bg-white p-0.5 text-sm">
          {([["missing", `Missing photos (${missing})`], ["all", `All watches (${rows.length})`]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setFilter(k)} className={`rounded-full px-4 py-1.5 ${filter === k ? "bg-cc-ink text-white" : "text-cc-muted"}`}>{l}</button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="rounded-full border border-cc-border bg-white px-4 py-2 text-sm outline-none focus:border-cc-ink" />
      </div>
      <ul className="mt-6 divide-y divide-cc-border overflow-hidden rounded-2xl border border-cc-border bg-white">
        {shown.map((r) => (
          <li key={r.ticker}>
            <Link href={`/admin/watch/${r.ticker}`} className="flex items-center gap-4 px-4 py-3 hover:bg-cc-secondary/60">
              <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-cc-photo">{r.thumb && <Image src={r.thumb} alt="" fill sizes="56px" className="object-cover" />}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{r.label}</span>
                <span className="font-mono text-xs text-cc-muted">{r.reference} · {r.sales} sales</span>
              </span>
              <span className="text-right text-xs text-cc-muted">
                {r.uploaded + r.store === 0 ? <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">No photo</span> : <>{r.uploaded ? `${r.uploaded} uploaded` : ""}{r.uploaded && r.store ? " · " : ""}{r.store ? `${r.store} from store` : ""}</>}
              </span>
              <span className="text-cc-muted">›</span>
            </Link>
          </li>
        ))}
        {!shown.length && <li className="px-4 py-10 text-center text-sm text-cc-muted">Every watch has a photo.</li>}
      </ul>
    </div>
  );
}
