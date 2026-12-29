"use server";

import { after } from "next/server";
import { esc, layout, sendEmail, siteUrl, table } from "./email";
import { CATALOG, BRANDS } from "./catalog";
import { supabaseServer } from "./supabase";

export interface LeadState {
  ok: boolean;
  error?: string;
}

const clip = (v: FormDataEntryValue | null, n = 500) => (typeof v === "string" ? v.trim().slice(0, n) : "");

/** Saves a valuation, sell or consign request to the private `leads` table. */
export async function submitLead(_prev: LeadState, form: FormData): Promise<LeadState> {
  if (clip(form.get("company"))) return { ok: true }; // honeypot: bots fill hidden fields
  const name = clip(form.get("name"), 120);
  const email = clip(form.get("email"), 200);
  const phone = clip(form.get("phone"), 40);
  const kind = clip(form.get("kind"));
  if (kind === "alert") {
    if (!email) return { ok: false, error: "Add the email to send the alert to." };
  } else if (!name || (!email && !phone)) return { ok: false, error: "Add your name and an email or phone number." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "That email doesn't look right." };

  const row = {
    kind: ["valuation", "sell", "consign", "trade", "alert", "contact"].includes(clip(form.get("kind"))) ? clip(form.get("kind")) : "valuation",
    ticker: clip(form.get("ticker"), 40) || null,
    name: name || email,
    email: email || null,
    phone: phone || null,
    message: clip(form.get("message"), 2000) || null,
    details: {
      watch: clip(form.get("watch"), 200) || undefined,
      year: clip(form.get("year"), 10) || undefined,
      condition: clip(form.get("condition"), 40) || undefined,
      set: clip(form.get("set"), 40) || undefined,
      estimate: clip(form.get("estimate"), 60) || undefined,
      target_price: clip(form.get("target_price"), 20) || undefined,
      direction: clip(form.get("direction"), 10) || undefined,
      topic: clip(form.get("topic"), 60) || undefined,
    },
  };

  const db = supabaseServer();
  if (!db) return { ok: false, error: "Requests can't be received right now. Please try again later." };
  const { data, error } = await db.from("leads").insert(row).select("id").single();
  if (error) {
    console.error("lead insert failed", error.message);
    return { ok: false, error: "Something went wrong sending that. Please try again." };
  }
  after(() => notify({ ...row, id: data.id }));
  return { ok: true };
}

const KIND_LABEL: Record<string, string> = {
  valuation: "Valuation / firm offer request",
  sell: "Sell request",
  consign: "Consignment request",
  trade: "Trade request",
  alert: "Price alert",
  contact: "Contact message",
};

type Lead = {
  id: number;
  kind: string;
  ticker: string | null;
  name: string;
  email: string | null;
  phone: string | null;
  message: string | null;
  details: Record<string, string | undefined>;
};

const money = (v?: string) => {
  const n = Number(String(v ?? "").replace(/[^0-9.]/g, ""));
  return n ? n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }) : v;
};

/** Emails the desk about a new lead, and confirms to the customer. Never throws. */
async function notify(lead: Lead) {
  const d = lead.details;
  const watchUrl = lead.ticker ? `${siteUrl()}/prices/${lead.ticker}` : undefined;
  const owner = process.env.LEAD_NOTIFY_EMAIL;
  const jobs: Promise<unknown>[] = [];

  if (owner) {
    const [lo, hi] = (d.estimate ?? "").split("-");
    jobs.push(
      sendEmail({
        to: owner,
        replyTo: lead.email ?? undefined,
        subject: `New ${(KIND_LABEL[lead.kind] ?? lead.kind).toLowerCase()}${d.watch ? `: ${d.watch}` : ""}`,
        html: layout(
          KIND_LABEL[lead.kind] ?? "New lead",
          table([
            ["Name", lead.name],
            ["Email", lead.email],
            ["Phone / WhatsApp", lead.phone],
            ["Watch", d.watch],
            ["Year", d.year],
            ["Condition", d.condition],
            ["Box & papers", d.set],
            ["Instant estimate", lo && hi ? `${money(lo)} – ${money(hi)}` : undefined],
            ["Alert", d.target_price ? `${d.direction === "above" ? "Rises above" : "Drops below"} ${money(d.target_price)}` : undefined],
            ["Message", lead.message],
            ["Lead #", lead.id],
          ]) + (lead.phone ? `<p style="margin-top:16px"><a href="https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}" style="color:#163226">Reply on WhatsApp</a></p>` : ""),
          watchUrl ? { label: "View the watch", href: watchUrl } : undefined,
        ),
      }),
    );
  }

  if (lead.email) {
    // Customer emails name the watch from the catalog, never from text the visitor typed.
    const c = CATALOG.find((x) => x.ticker === lead.ticker);
    const known = c ? `${BRANDS.find((b) => b.slug === c.brand)?.name ?? ""} ${c.name}`.trim() : null;
    if (lead.kind === "alert" && !known) return void (await Promise.allSettled(jobs));
    const html =
      lead.kind === "alert"
        ? layout(
            "Your price alert is set",
            `<p>We'll email you when the <strong>${esc(known)}</strong> ${d.direction === "above" ? "rises above" : "drops below"} <strong>${esc(money(d.target_price))}</strong>.</p><p>Prices update as new sales land, so this can take a while. You'll get one email when it triggers.</p>`,
            watchUrl ? { label: "See today's price", href: watchUrl } : undefined,
          )
        : layout(
            "Thanks, we have your request",
            `<p>We usually reply within one business day.</p>${known ? `<p>Watch: <strong>${esc(known)}</strong></p>` : ""}${lead.kind !== "contact" ? "<p>To speed things up, have clear photos of the dial, case back, clasp and any papers ready.</p>" : ""}`,
            { label: "Browse live prices", href: `${siteUrl()}/prices` },
          );
    jobs.push(sendEmail({ to: lead.email, subject: lead.kind === "alert" ? `Price alert set: ${known}` : "We received your request", html }));
  }

  await Promise.allSettled(jobs);
}
