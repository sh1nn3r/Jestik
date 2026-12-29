import { revalidateTag } from "next/cache";

/**
 * POST /api/revalidate with header `Authorization: Bearer $REVALIDATE_SECRET`
 * after importing new sales, retail prices or dealer prices, to refresh every page.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }
  revalidateTag("market", "max");
  revalidateTag("dealer", "max");
  return Response.json({ ok: true });
}
