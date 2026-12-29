"use client";

import { ColorType, LineSeries, createChart, type Time } from "lightweight-charts";
import { useEffect, useRef } from "react";
import type { Point } from "@/lib/types";

/** Two price histories rebased to 100 at their first common day, so moves compare fairly. */
export default function CompareChart({ a, b, colors = ["#163226", "#c08a2b"] }: { a: Point[]; b: Point[]; colors?: [string, string] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!box.current || !a.length || !b.length) return;
    const start = a[0].time > b[0].time ? a[0].time : b[0].time;
    const rebase = (s: Point[]) => {
      const from = s.filter((p) => p.time >= start);
      const base = from[0]?.value || 1;
      return from.map((p) => ({ time: p.time as Time, value: (p.value / base) * 100 }));
    };
    const chart = createChart(box.current, {
      height: 340,
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: "#606a74", attributionLogo: false },
      grid: { vertLines: { color: "#eef0f3" }, horzLines: { color: "#eef0f3" } },
      rightPriceScale: { borderColor: "#dee2e5" },
      timeScale: { borderColor: "#dee2e5", fixLeftEdge: true, fixRightEdge: true },
      localization: { priceFormatter: (v: number) => v.toFixed(1) },
    });
    [a, b].forEach((s, i) => chart.addSeries(LineSeries, { color: colors[i], lineWidth: 2, priceLineVisible: false }).setData(rebase(s)));
    chart.timeScale().fitContent();
    return () => chart.remove();
  }, [a, b, colors]);
  return <div ref={box} />;
}
