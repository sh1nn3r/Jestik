import { esc, layout, sendEmail, siteUrl } from "@/lib/email";
import { getPublicMarket } from "@/lib/public";
import { supabaseServer } from "@/lib/supabase";

/**
 * Daily price-alert check, run by Vercel Cron (see vercel.json). Emails each alert whose
 * watch has crossed its target, then marks it sent so it fires once.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("unauthorized", { status: 401 });

  const db = supabaseServer();
  if (!db) return Response.json({ error: "no database" }, { status: 500 });
  const { data: alerts, error } = await db.from("leads").select("id,ticker,email,details").eq("kind", "alert").eq("status", "new").limit(1000);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const market = await getPublicMarket();
  const byTicker = new Map(market.models.map((m) => [m.model.ticker, m]));
  let sent = 0;
  for (const a of alerts ?? []) {
    const m = a.ticker ? byTicker.get(a.ticker) : undefined;
    const target = Number(String(a.details?.target_price ?? "").replace(/[^0-9.]/g, ""));
    if (!m || !a.email || !target || m.quote.last <= 0) continue;
    const above = a.details?.direction === "above";
    if (above ? m.quote.last < target : m.quote.last > target) continue;

    const usd = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
    const label = `${m.brand.name} ${m.model.name}`;
    const ok = await sendEmail({
      to: a.email,
      subject: `Price alert: ${label} is now ${usd(m.quote.last)}`,
      html: layout(
        `${label} ${above ? "rose above" : "dropped below"} your price`,
        `<p>The ${esc(label)} (${esc(m.model.reference)}) is now valued at <strong>${usd(m.quote.last)}</strong>, ${above ? "above" : "below"} your alert at ${usd(target)}.</p><p>This alert has now fired and won't email you again. You can set a new one on the watch's page.</p>`,
        { label: "See the price", href: `${siteUrl()}/prices/${m.model.ticker}` },
      ),
    });
    if (ok) {
      await db.from("leads").update({ status: "sent" }).eq("id", a.id);
      sent++;
    }
  }
  return Response.json({ checked: alerts?.length ?? 0, sent });
}
