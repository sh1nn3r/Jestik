import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <p className="font-mono text-gold">404</p>
      <h1 className="mt-2 text-2xl font-semibold">Ticker not listed</h1>
      <Link href="/" className="mt-6 inline-block text-sm text-zinc-400 hover:text-zinc-100">← Back to markets</Link>
    </div>
  );
}
