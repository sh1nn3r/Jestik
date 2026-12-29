import { Suspense } from "react";
import LoginForm from "@/components/admin/LoginForm";
import WatchList from "@/components/admin/WatchList";
import { logout } from "@/lib/admin-actions";
import { isAdmin } from "@/lib/admin-auth";
import { getMarket } from "@/lib/market";
import { getStoreImages } from "@/lib/media";
import { getUploadedPhotos } from "@/lib/photos";

async function Content() {
  if (!(await isAdmin())) return <LoginForm />;
  const [market, store, uploaded] = await Promise.all([getMarket(), getStoreImages(), getUploadedPhotos()]);
  const rows = market.models
    .filter((m) => m.quote.last > 0)
    .sort((a, b) => b.sales.length - a.sales.length)
    .map((m) => ({
      ticker: m.model.ticker,
      label: `${m.brand.name} ${m.model.name}`,
      reference: m.model.reference,
      sales: m.sales.length,
      uploaded: uploaded[m.model.ticker]?.length ?? 0,
      store: store[m.model.ticker]?.length ?? 0,
      thumb: uploaded[m.model.ticker]?.[0]?.url ?? store[m.model.ticker]?.[0] ?? null,
    }));
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Watch photos</h1>
          <p className="mt-1 text-sm text-cc-muted">Uploaded photos appear first on the site, ahead of store photos. Most-traded watches are listed first.</p>
        </div>
        <form action={logout}><button className="text-sm text-cc-muted hover:text-cc-fg">Sign out</button></form>
      </div>
      <WatchList rows={rows} />
    </>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-cc-secondary" />}>
      <Content />
    </Suspense>
  );
}
