import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import Link from "next/link";

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm" });

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`site ${sans.variable} min-h-screen font-sans`}>
      <header className="bg-cc-ink text-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-5">
          <Link href="/admin" className="font-semibold">Pinstack admin</Link>
          <Link href="/" className="ml-auto text-sm text-white/70 hover:text-white">View site ↗</Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-10">{children}</main>
    </div>
  );
}
