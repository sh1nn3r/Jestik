import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { supabaseServer } from "./supabase";

const BASE = `${(process.env.SUPABASE_URL ?? "https://nyyhlmenmsmvmzdowtpp.supabase.co").replace(/\/$/, "")}/storage/v1/object/public/site`;
export const photoUrl = (path: string) => `${BASE}/${path}`;

export interface UploadedPhoto {
  id: number;
  path: string;
  url: string;
}

/** Photos uploaded through /admin, by ticker, in display order. */
export async function getUploadedPhotos(): Promise<Record<string, UploadedPhoto[]>> {
  "use cache";
  cacheLife("days");
  cacheTag("photos");
  const db = supabaseServer();
  if (!db) return {};
  const { data, error } = await db.from("watch_photos").select("id,ticker,path,position").order("position").order("id");
  if (error) {
    console.error("watch_photos", error.message);
    return {};
  }
  const out: Record<string, UploadedPhoto[]> = {};
  for (const r of data ?? []) (out[r.ticker] ??= []).push({ id: r.id, path: r.path, url: photoUrl(r.path) });
  return out;
}
