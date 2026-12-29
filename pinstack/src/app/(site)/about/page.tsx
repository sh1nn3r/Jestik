import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Kicker, btn } from "@/components/site/bits";
import { img } from "@/lib/media";
import { getPublicMarket } from "@/lib/public";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "About & methodology", description: "Who we are and exactly how we price watches." };

export default async function AboutPage() {
  const market = await getPublicMarket();
  const priced = market.models.filter((m) => m.quote.last > 0);
  const sales = priced.reduce((n, m) => n + m.sales.length, 0);
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-2">
        <div>
          <Kicker>About {SITE.name}</Kicker>
          <h1 className="mt-3 text-4xl sm:text-6xl">Watch prices you can trace back to real sales.</h1>
          <p className="mt-6 text-lg text-cc-muted">
            {SITE.name} is the market desk of Chrono Candy, a dealer in pre-owned Rolex, Patek Philippe, Audemars Piguet and more. We publish the numbers we trade on, so collectors can buy and sell knowing what a watch is actually worth.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/value" className={btn}>Value my watch</Link>
            <Link href="/contact" className="inline-flex items-center rounded-full border border-cc-border bg-white px-6 py-3 text-sm font-medium">Contact us</Link>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem]">
          <Image src={img("hero-5726.jpg")} alt="" fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>

      <section className="bg-cc-secondary/60">
        <div className="mx-auto max-w-4xl px-5 py-16">
          <Kicker>Methodology</Kicker>
          <h2 className="mt-2 text-4xl">How we price a watch</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {[
              ["Completed sales only", `Prices come from ${sales} completed sales across ${priced.length} references, not asking prices, which run high and stale.`],
              ["Recent sales count most", "Each sale is weighted by how recent it is. A reference that trades often reacts within days; a rare one moves more slowly and shows a wider range."],
              ["Exact references", "A Submariner 126610LN and 126610LV are different watches with different prices. We never blend references together."],
              ["Indexes by brand", "Each brand index follows the average daily move of its references from a base of 1000, so you can see the direction of a whole market at a glance."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-3xl bg-white p-6">
                <p className="font-display text-xl">{t}</p>
                <p className="mt-2 text-sm text-cc-muted">{d}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm text-cc-muted">
            Prices are estimates of what a typical example sells for, not offers. Condition, completeness and service history move the value of an individual watch. Want the raw view? Open the <Link href="/terminal" className="text-cc-primary hover:underline">market terminal</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
