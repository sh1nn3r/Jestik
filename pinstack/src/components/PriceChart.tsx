"use client";

import {
  AreaSeries,
  ColorType,
  CrosshairMode,
  LineSeries,
  LineStyle,
  createChart,
  createSeriesMarkers,
  type IChartApi,
  type ISeriesApi,
  type ISeriesMarkersPluginApi,
  type Time,
} from "lightweight-charts";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Point, Sale } from "@/lib/types";

const RANGES = [
  { key: "1M", days: 30 },
  { key: "3M", days: 91 },
  { key: "6M", days: 182 },
  { key: "YTD", days: -1 },
  { key: "1Y", days: 365 },
  { key: "ALL", days: 0 },
] as const;
type RangeKey = (typeof RANGES)[number]["key"];

const UP = "#22c55e";
const DOWN = "#ef4444";

interface Props {
  series: Point[];
  retailSeries?: Point[];
  sales?: Sale[];
  kind: "usd" | "index";
  height?: number;
  defaultRange?: RangeKey;
  theme?: "dark" | "light";
}

const THEMES = {
  dark: { text: "#8b93a1", grid: "#1c2230", border: "#262d3d" },
  light: { text: "#606a74", grid: "#eef0f3", border: "#dee2e5" },
};

function fmt(kind: Props["kind"], v: number) {
  return kind === "usd"
    ? v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
    : v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function shift(day: string, days: number) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

export default function PriceChart({ series, retailSeries, sales, kind, height = 380, defaultRange = "1Y", theme = "dark" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const areaRef = useRef<ISeriesApi<"Area"> | null>(null);
  const retailRef = useRef<ISeriesApi<"Line"> | null>(null);
  const markersRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);
  const [range, setRange] = useState<RangeKey>(defaultRange);
  const [showRetail, setShowRetail] = useState(true);
  const [showSales, setShowSales] = useState(true);
  const [hover, setHover] = useState<{ time: string; value: number } | null>(null);

  const last = series[series.length - 1];
  const from = useMemo(() => {
    const r = RANGES.find((x) => x.key === range)!;
    if (r.days === 0) return series[0].time;
    if (r.days === -1) return `${last.time.slice(0, 4)}-01-01`;
    return shift(last.time, r.days);
  }, [range, series, last.time]);

  // Colour the line by direction over the selected range, like a stock chart.
  const startValue = series.find((p) => p.time >= from)?.value ?? series[0].value;
  const up = last.value >= startValue;
  const color = up ? UP : DOWN;

  useEffect(() => {
    if (!box.current) return;
    const chart = createChart(box.current, {
      height,
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: THEMES[theme].text,
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
        attributionLogo: false,
      },
      grid: { vertLines: { color: THEMES[theme].grid }, horzLines: { color: THEMES[theme].grid } },
      rightPriceScale: { borderColor: THEMES[theme].border },
      timeScale: { borderColor: THEMES[theme].border, fixLeftEdge: true, fixRightEdge: true },
      crosshair: { mode: CrosshairMode.Magnet },
      localization: { priceFormatter: (v: number) => fmt(kind, v) },
    });
    chartRef.current = chart;

    if (retailSeries?.length) {
      const retail = chart.addSeries(LineSeries, {
        color: "#64748b",
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: false,
        title: "Retail",
      });
      retail.setData(retailSeries.map((p) => ({ time: p.time as Time, value: p.value })));
      retailRef.current = retail;
    }

    const area = chart.addSeries(AreaSeries, { lineWidth: 2, priceLineVisible: true });
    area.setData(series.map((p) => ({ time: p.time as Time, value: p.value })));
    areaRef.current = area;
    markersRef.current = createSeriesMarkers(area, []);

    chart.subscribeCrosshairMove((param) => {
      const d = param.time ? param.seriesData.get(area) : undefined;
      setHover(d && "value" in d ? { time: String(param.time), value: Number(d.value) } : null);
    });

    return () => {
      chart.remove();
      chartRef.current = null;
      areaRef.current = null;
      retailRef.current = null;
      markersRef.current = null;
    };
  }, [series, retailSeries, height, kind, theme]);

  useEffect(() => {
    areaRef.current?.applyOptions({
      lineColor: color,
      topColor: `${color}55`,
      bottomColor: `${color}05`,
    });
    chartRef.current?.timeScale().setVisibleRange({ from: from as Time, to: last.time as Time });
  }, [color, from, last.time, series]);

  useEffect(() => {
    retailRef.current?.applyOptions({ visible: showRetail });
  }, [showRetail, series]);

  useEffect(() => {
    markersRef.current?.setMarkers(
      showSales && sales?.length
        ? sales.map((s) => ({
            time: s.date as Time,
            position: "inBar" as const,
            shape: "circle" as const,
            color: "#e2e8f0",
            size: 0.6,
          }))
        : [],
    );
  }, [sales, showSales, series]);

  const shown = hover ?? { time: last.time, value: last.value };
  const diff = shown.value - startValue;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
        <div>
          <div className="text-2xl font-semibold tabular-nums">{fmt(kind, shown.value)}</div>
          <div className="text-sm tabular-nums" style={{ color: diff >= 0 ? UP : DOWN }}>
            {diff >= 0 ? "+" : ""}
            {fmt(kind, diff)} ({diff >= 0 ? "+" : ""}
            {((diff / startValue) * 100).toFixed(2)}%) <span className="text-zinc-500">· {range} · {shown.time}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {retailSeries?.length ? (
            <Toggle on={showRetail} onClick={() => setShowRetail((v) => !v)} label="Retail" />
          ) : null}
          {sales?.length ? <Toggle on={showSales} onClick={() => setShowSales((v) => !v)} label="Sales" /> : null}
          <div className="flex rounded-md border border-zinc-800 overflow-hidden">
            {RANGES.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={`px-2.5 py-1 text-xs font-medium ${
                  range === r.key ? "bg-zinc-200 text-zinc-900" : "text-zinc-400 hover:bg-zinc-800"
                }`}
              >
                {r.key}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div ref={box} style={{ height }} />
    </div>
  );
}

function Toggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-1 text-xs rounded-md border ${
        on ? "border-zinc-500 text-zinc-200" : "border-zinc-800 text-zinc-500"
      }`}
    >
      {on ? "●" : "○"} {label}
    </button>
  );
}
