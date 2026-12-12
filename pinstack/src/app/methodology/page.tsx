import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { INDEX_BASE, MAX_BANDWIDTH_DAYS, MIN_BANDWIDTH_DAYS } from "@/lib/pricing";

export const metadata: Metadata = { title: "Methodology" };

export default function Methodology() {
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold">How Pinstack values watches</h1>
      <Card className="space-y-4 text-sm leading-relaxed text-zinc-300">
        <p>
          Pinstack shows values only. Nothing on this site is an offer to buy or sell, and there is no trading.
        </p>
        <h2 className="text-base font-semibold text-zinc-100">Model value</h2>
        <p>
          A model&apos;s value on any day is a weighted average of completed sale prices, where each sale counts less
          the further it is from that day. The weighting window adapts to how often a reference trades: between{" "}
          {MIN_BANDWIDTH_DAYS} days for busy references and {MAX_BANDWIDTH_DAYS} days for rare ones. The result is a
          line that moves every day and glides between sales instead of jumping.
        </p>
        <p>
          The dashed line on each chart is the brand&apos;s retail list price, and the premium to retail compares the
          two. The dots are the sales behind the estimate. When a new sale comes in, recent history is refined, as a
          price guide would. A model with no sales yet is shown at retail; where no list price is on file
          (many discontinued references), the chart shows sales only and the premium reads —.
        </p>
        <h2 className="text-base font-semibold text-zinc-100">Indexes</h2>
        <p>
          Each brand index is chain-linked: every day it moves by the equal-weighted average daily change of the models
          that have a value, starting at {INDEX_BASE.toLocaleString()}. A model joins its index on its first sale, so new
          listings never cause a jump. The Pinstack Composite (PINX) averages the brand indexes equally,
          so a brand with many tracked models doesn&apos;t outweigh the rest.
        </p>
      </Card>
    </div>
  );
}
