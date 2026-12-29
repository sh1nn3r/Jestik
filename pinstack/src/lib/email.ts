import "server-only";
import { SITE } from "./site";

/**
 * Sends email through Resend's HTTP API. Needs RESEND_API_KEY and a verified sending
 * domain (EMAIL_FROM, e.g. "Pinstack <alerts@pinstack.com>"). Without a key it logs and
 * skips, so forms keep working before email is set up.
 */
export async function sendEmail(msg: { to: string; subject: string; html: string; replyTo?: string }): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? `${SITE.name} <alerts@pinstack.com>`;
  if (!key) {
    console.warn("email skipped: RESEND_API_KEY not set", msg.subject);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [msg.to], subject: msg.subject, html: msg.html, reply_to: msg.replyTo }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) console.error("email failed", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("email failed", e);
    return false;
  }
}

export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const siteUrl = () => (process.env.SITE_URL ?? "https://pinstack.com").replace(/\/$/, "");

/** A simple branded email shell. `body` must already be escaped. */
export function layout(title: string, body: string, cta?: { label: string; href: string }) {
  return `<!doctype html><html><body style="margin:0;background:#f4f6f5;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#16251f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #dee2e5">
<tr><td style="background:#163226;padding:20px 28px;color:#fff;font-family:Georgia,serif;font-size:22px">${esc(SITE.name)}</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:400;font-size:26px;line-height:1.2">${esc(title)}</h1>
<div style="font-size:15px;line-height:1.6;color:#3b4741">${body}</div>
${cta ? `<p style="margin:28px 0 0"><a href="${esc(cta.href)}" style="display:inline-block;background:#163226;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:14px">${esc(cta.label)}</a></p>` : ""}
</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid #eef0f3;font-size:12px;color:#606a74">${esc(SITE.name)} · Prices are estimates, not offers. <a href="${siteUrl()}" style="color:#606a74">${siteUrl().replace(/^https?:\/\//, "")}</a></td></tr>
</table></td></tr></table></body></html>`;
}

export function table(rows: [string, unknown][]) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:8px 0">${rows
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#606a74;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${esc(v)}</td></tr>`)
    .join("")}</table>`;
}
