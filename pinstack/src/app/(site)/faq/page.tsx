import type { Metadata } from "next";
import Link from "next/link";
import { Kicker } from "@/components/site/bits";
import { FAQ } from "@/lib/content";

export const metadata: Metadata = { title: "FAQ", description: "How our prices, valuations, alerts and selling work." };

export default function FaqPage() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Kicker>Help</Kicker>
      <h1 className="mt-2 text-4xl sm:text-5xl">Frequently asked questions</h1>
      <div className="mt-10 divide-y divide-cc-border rounded-3xl border border-cc-border bg-white">
        {FAQ.map(([q, a], i) => (
          <details key={q} open={i === 0} className="group px-6 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{q}<span className="text-xl text-cc-muted transition group-open:rotate-45">+</span></summary>
            <p className="mt-3 text-cc-muted">{a}</p>
          </details>
        ))}
      </div>
      <p className="mt-8 text-center text-cc-muted">Still have a question? <Link href="/contact" className="text-cc-primary hover:underline">Contact us</Link></p>
    </div>
  );
}
