import type { Metadata } from "next";
import ModelTable from "@/components/ModelTable";
import { Card } from "@/components/ui";
import { getPublicMarket as getMarket } from "@/lib/public";

export const metadata: Metadata = { title: "All Watches" };

export default async function WatchesPage() {
  const market = await getMarket();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">All Watches</h1>
      {market.brands.map((b) => {
        const models = market.models.filter((m) => m.brand.slug === b.slug);
        if (!models.length) return null;
        return (
          <Card key={b.slug}>
            <h2 className="text-sm uppercase tracking-wide text-zinc-500 mb-3">
              {b.name} <span className="font-mono">· {b.symbol}</span>
            </h2>
            <ModelTable models={models} showBrand={false} />
          </Card>
        );
      })}
    </div>
  );
}
