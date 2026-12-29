"use server";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { ADMIN_COOKIE, adminToken, isAdmin, safeEqual } from "./admin-auth";
import { CATALOG } from "./catalog";
import { supabaseServer } from "./supabase";

export async function login(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const pw = process.env.ADMIN_PASSWORD;
  const given = String(form.get("password") ?? "");
  if (!pw || !safeEqual(given, pw)) {
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Wrong password." };
  }
  (await cookies()).set(ADMIN_COOKIE, adminToken()!, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin");
}

async function guard() {
  if (!(await isAdmin())) throw new Error("Not signed in");
  const db = supabaseServer();
  if (!db) throw new Error("Database not configured");
  return db;
}

function refresh() {
  updateTag("photos");
}

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Uploads one photo (already resized in the browser) for a watch. */
export async function uploadPhoto(ticker: string, form: FormData): Promise<{ ok: boolean; error?: string }> {
  const db = await guard();
  if (!CATALOG.some((c) => c.ticker === ticker)) return { ok: false, error: "Unknown watch" };
  const file = form.get("file");
  if (!(file instanceof File)) return { ok: false, error: "No file" };
  const ext = TYPES[file.type];
  if (!ext) return { ok: false, error: "Use a JPEG, PNG or WebP photo" };
  if (file.size > 4 * 1024 * 1024) return { ok: false, error: "Photo is too large" };

  const path = `watches/${ticker}/${randomUUID()}.${ext}`;
  const up = await db.storage.from("site").upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (up.error) return { ok: false, error: up.error.message };
  const { data: last } = await db.from("watch_photos").select("position").eq("ticker", ticker).order("position", { ascending: false }).limit(1);
  const { error } = await db.from("watch_photos").insert({ ticker, path, position: (last?.[0]?.position ?? -1) + 1 });
  if (error) {
    await db.storage.from("site").remove([path]);
    return { ok: false, error: error.message };
  }
  refresh();
  return { ok: true };
}

export async function deletePhoto(id: number) {
  const db = await guard();
  const { data } = await db.from("watch_photos").select("path").eq("id", id).single();
  if (data?.path) await db.storage.from("site").remove([data.path]);
  await db.from("watch_photos").delete().eq("id", id);
  refresh();
}

/** Moves a photo to the front (dir 0), or one step earlier (-1) / later (+1). */
export async function movePhoto(ticker: string, id: number, dir: -1 | 0 | 1) {
  const db = await guard();
  const { data } = await db.from("watch_photos").select("id").eq("ticker", ticker).order("position").order("id");
  const ids = (data ?? []).map((r) => r.id as number);
  const i = ids.indexOf(id);
  if (i < 0) return;
  ids.splice(i, 1);
  ids.splice(dir === 0 ? 0 : Math.max(0, Math.min(ids.length, i + dir)), 0, id);
  await Promise.all(ids.map((pid, position) => db.from("watch_photos").update({ position }).eq("id", pid)));
  refresh();
}
