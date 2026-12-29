import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kicker, btn } from "@/components/site/bits";
import { GUIDES } from "@/lib/content";
import { img } from "@/lib/media";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const g = GUIDES.find((x) => x.slug === slug);
  return g ? { title: g.title, description: g.dek, openGraph: { images: [img(g.image)] } } : { title: "Not found" };
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const g = GUIDES.find((x) => x.slug === slug);
  if (!g) notFound();
  const more = GUIDES.filter((x) => x.slug !== g.slug);
  return (
    <article className="pb-20">
      <header className="mx-auto max-w-3xl px-5 pt-14 text-center">
        <Kicker><Link href="/guides" className="hover:text-cc-fg">Buyer’s guides</Link> · {g.minutes} min read</Kicker>
        <h1 className="mt-4 text-4xl sm:text-6xl">{g.title}</h1>
        <p className="mt-5 text-lg text-cc-muted">{g.dek}</p>
      </header>
      <div className="mx-auto mt-10 max-w-5xl px-5">
        <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-cc-photo">
          <Image src={img(g.image)} alt="" fill priority sizes="(min-width:1024px) 1024px, 100vw" className="object-cover" />
        </div>
      </div>
      <div className="mx-auto mt-12 max-w-2xl space-y-5 px-5 text-[17px] leading-relaxed">
        {g.body.map((b, i) =>
          b.h ? <h2 key={i} className="pt-4 text-3xl">{b.h}</h2>
          : b.list ? <ul key={i} className="list-disc space-y-2 pl-5 marker:text-cc-primary">{b.list.map((li) => <li key={li}>{li}</li>)}</ul>
          : <p key={i} className="text-cc-fg/85">{b.p}</p>,
        )}
        <div className="!mt-12 rounded-3xl bg-cc-accent p-6">
          <p className="font-display text-2xl">What is your watch worth?</p>
          <p className="mt-1 text-sm text-cc-muted">Get an instant estimate from completed sales, adjusted for condition and set.</p>
          <Link href="/value" className={`${btn} mt-4`}>Value my watch</Link>
        </div>
      </div>
      <div className="mx-auto mt-16 max-w-5xl px-5">
        <h2 className="text-2xl">Keep reading</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {more.map((m) => (
            <Link key={m.slug} href={`/guides/${m.slug}`} className="group flex gap-4 rounded-2xl border border-cc-border bg-white p-3">
              <span className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-cc-photo"><Image src={img(m.image)} alt="" fill sizes="128px" className="object-cover" /></span>
              <span className="self-center"><span className="block font-display text-lg group-hover:text-cc-primary">{m.title}</span><span className="text-xs text-cc-muted">{m.minutes} min read</span></span>
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}
