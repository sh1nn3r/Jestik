import type { Metadata } from "next";
import Link from "next/link";
import { Kicker, WatchImage } from "@/components/site/bits";
import { GUIDES } from "@/lib/content";
import { img } from "@/lib/media";

export const metadata: Metadata = { title: "Buyer’s guides", description: "Practical guides to buying, selling and owning luxury watches." };

export default function GuidesPage() {
  const [lead, ...rest] = GUIDES;
  return (
    <div className="mx-auto max-w-7xl px-5 py-14">
      <Kicker>Buyer’s guides</Kicker>
      <h1 className="mt-2 text-4xl sm:text-5xl">Buy and sell with confidence</h1>
      <Link href={`/guides/${lead.slug}`} className="group mt-10 grid overflow-hidden rounded-3xl border border-cc-border bg-white md:grid-cols-2">
        <WatchImage src={img(lead.image)} alt="" sizes="(min-width:768px) 50vw, 100vw" className="aspect-[4/3] md:aspect-auto md:min-h-80" priority />
        <div className="flex flex-col justify-center p-8">
          <p className="text-xs uppercase tracking-wider text-cc-muted">{lead.minutes} min read</p>
          <h2 className="mt-3 text-3xl group-hover:text-cc-primary">{lead.title}</h2>
          <p className="mt-3 text-cc-muted">{lead.dek}</p>
          <span className="mt-6 text-sm font-medium text-cc-primary">Read the guide →</span>
        </div>
      </Link>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {rest.map((g) => (
          <Link key={g.slug} href={`/guides/${g.slug}`} className="group overflow-hidden rounded-3xl border border-cc-border bg-white">
            <WatchImage src={img(g.image)} alt="" sizes="(min-width:768px) 50vw, 100vw" className="aspect-[16/9]" />
            <div className="p-6">
              <p className="text-xs uppercase tracking-wider text-cc-muted">{g.minutes} min read</p>
              <h2 className="mt-2 text-2xl group-hover:text-cc-primary">{g.title}</h2>
              <p className="mt-2 text-sm text-cc-muted">{g.dek}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
