import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "ps_admin";

/** Session token derived from ADMIN_PASSWORD, so changing the password signs everyone out. */
export function adminToken(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  return pw ? createHmac("sha256", pw).update("pinstack-admin-v1").digest("hex") : null;
}

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function isAdmin(): Promise<boolean> {
  const token = adminToken();
  const got = (await cookies()).get(ADMIN_COOKIE)?.value;
  return !!token && !!got && safeEqual(got, token);
}
