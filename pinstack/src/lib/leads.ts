"use server";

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
  const { error } = await db.from("leads").insert(row);
  if (error) {
    console.error("lead insert failed", error.message);
    return { ok: false, error: "Something went wrong sending that. Please try again." };
  }
  return { ok: true };
}
