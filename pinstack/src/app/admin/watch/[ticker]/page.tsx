import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import LoginForm from "@/components/admin/LoginForm";
import PhotoGrid from "@/components/admin/PhotoGrid";
import Uploader from "@/components/admin/Uploader";
import { isAdmin } from "@/lib/admin-auth";
import { getMarket } from "@/lib/market";
import { getStoreImages } from "@/lib/media";
import { getUploadedPhotos } from "@/lib/photos";

async function Content({ params }: { params: PageProps<"/admin/watch/[ticker]">["params"] }) {
  if (!(await isAdmin())) return <LoginForm />;
  const { ticker } = await params;
  const [market, store, uploaded] = await Promise.all([getMarket(), getStoreImages(), getUploadedPhotos()]);
  const m = market.models.find((x) => x.model.ticker === ticker.toUpperCase());
  if (!m) notFound();
  const t = m.model.ticker;
  return (
    <>
      <Link href="/admin" className="text-sm text-cc-muted hover:text-cc-fg">‹ All watches</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-cc-muted">{m.brand.name}</p>
          <h1 className="text-3xl">{m.model.name}</h1>
          <p className="font-mono text-sm text-cc-muted">{m.model.reference}</p>
        </div>
        <Link href={`/prices/${t}`} className="text-sm text-cc-muted hover:text-cc-fg">View on site ↗</Link>
      </div>
      <section className="mt-8"><Uploader ticker={t} /></section>
      <section className="mt-10">
        <h2 className="mb-4 text-xl">Your photos</h2>
        <PhotoGrid ticker={t} photos={uploaded[t] ?? []} />
      </section>
      {(store[t]?.length ?? 0) > 0 && (
        <section className="mt-10">
          <h2 className="text-xl">From the store listing</h2>
          <p className="mb-4 text-sm text-cc-muted">Shown after your photos. Manage these in Shopify.</p>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {store[t].map((src) => (
              <div key={src} className="relative aspect-square overflow-hidden rounded-xl bg-cc-photo"><Image src={src} alt="" fill sizes="120px" className="object-cover" /></div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default function AdminWatchPage({ params }: PageProps<"/admin/watch/[ticker]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-cc-secondary" />}>
      <Content params={params} />
    </Suspense>
  );
}
