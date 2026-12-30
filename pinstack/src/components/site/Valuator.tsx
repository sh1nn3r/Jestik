"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { CONDITIONS, SETS } from "@/lib/site";
import LeadForm from "./LeadForm";

export interface ValuatorModel {
  ticker: string;
  brand: string;
  label: string;
  value: number;
  spread: number;
  sales: number;
  image: string | null;
}

const usd = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const round = (v: number) => Math.round(v / 250) * 250;
const field = "w-full rounded-xl border border-cc-border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-cc-primary";

export default function Valuator({ models, initial }: { models: ValuatorModel[]; initial?: string }) {
  const [ticker, setTicker] = useState(initial && models.some((m) => m.ticker === initial) ? initial : "");
  const [condition, setCondition] = useState<string>("excellent");
  const [set, setSet] = useState<string>("full");
  const [year, setYear] = useState("");
  const model = models.find((m) => m.ticker === ticker);
  const brands = useMemo(() => [...new Set(models.map((m) => m.brand))], [models]);

  const est = useMemo(() => {
    if (!model) return null;
    const f = (CONDITIONS.find((c) => c.id === condition)?.factor ?? 1) * (SETS.find((s) => s.id === set)?.factor ?? 1);
    const mid = model.value * f;
    return { low: round(mid * (1 - model.spread)), mid: round(mid), high: round(mid * (1 + model.spread)) };
  }, [model, condition, set]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="rounded-2xl border border-cc-border bg-white p-6 space-y-4">
        <label className="block">
          <span className="text-sm font-medium">Watch</span>
          <select value={ticker} onChange={(e) => setTicker(e.target.value)} className={`${field} mt-1.5`}>
            <option value="">Choose a reference…</option>
            {brands.map((b) => (
              <optgroup key={b} label={b}>
                {models.filter((m) => m.brand === b).map((m) => <option key={m.ticker} value={m.ticker}>{m.label}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium">Condition</span>
            <select value={condition} onChange={(e) => setCondition(e.target.value)} className={`${field} mt-1.5`}>
              {CONDITIONS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium">Box and papers</span>
            <select value={set} onChange={(e) => setSet(e.target.value)} className={`${field} mt-1.5`}>
              {SETS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>
        <label className="block">
          <span className="text-sm font-medium">Year (optional)</span>
          <input value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" placeholder="e.g. 2021" className={`${field} mt-1.5`} />
        </label>
        <p className="text-xs text-cc-muted">Don&apos;t see your watch? Use the form below and we&apos;ll value it by hand.</p>
      </div>

      <div className="rounded-2xl bg-cc-primary text-white p-6 sm:p-8 flex flex-col">
        {model && est ? (
          <>
            <div className="flex items-center gap-4">
              <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-white/10">
                {model.image && <Image src={model.image} alt="" fill sizes="64px" className="object-cover" />}
              </span>
              <div>
                <p className="text-sm text-white/70">Estimated market value</p>
                <p className="mt-0.5 text-sm font-medium">{model.brand} {model.label}</p>
              </div>
            </div>
            <p className="mt-6 font-display text-5xl sm:text-6xl tabular-nums">{usd(est.mid)}</p>
            <p className="mt-2 text-white/80 tabular-nums">Range {usd(est.low)} – {usd(est.high)}</p>
            <p className="mt-6 text-xs text-white/60">
              Based on {model.sales ? `${model.sales} completed sale${model.sales === 1 ? "" : "s"} of this reference` : "market data for this reference"}, adjusted for condition and set. A firm offer depends on photos and an inspection.
            </p>
            <div className="mt-8 rounded-2xl bg-white p-5 text-cc-fg">
              <p className="font-medium">Want a firm offer?</p>
              <p className="mb-4 text-sm text-cc-muted">Buy outright, consign or trade. No obligation.</p>
              <LeadForm
                kind="valuation"
                hidden={{ ticker: model.ticker, watch: `${model.brand} ${model.label}`, year, condition, set, estimate: `${est.low}-${est.high}` }}
              />
            </div>
          </>
        ) : (
          <div className="my-auto">
            <p className="font-display text-3xl">Pick a watch to see its value.</p>
            <p className="mt-2 text-white/70">Your estimate updates as you change condition and box and papers.</p>
          </div>
        )}
      </div>
    </div>
  );
}
