import Link from "next/link";

export default function NotFound() {
  return (
    <div className="site min-h-screen py-24 text-center">
      <p className="font-mono text-cc-primary">404</p>
      <h1 className="mt-2 text-2xl font-semibold">Page not found</h1>
      <Link href="/" className="mt-6 inline-block text-sm text-cc-muted hover:text-cc-fg">← Back home</Link>
    </div>
  );
}
