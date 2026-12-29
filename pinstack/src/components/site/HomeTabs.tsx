"use client";

import { useState } from "react";

/** Tab strip over pre-rendered panels; panels are server components passed in. */
export default function HomeTabs({ tabs }: { tabs: { id: string; label: string; panel: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  return (
    <div>
      <div className="no-scrollbar flex gap-8 overflow-x-auto border-b border-cc-border" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={active === t.id}
            onClick={() => setActive(t.id)}
            className={`-mb-px whitespace-nowrap border-b-2 pb-3 pt-1 text-[17px] transition ${active === t.id ? "border-cc-ink text-cc-fg" : "border-transparent text-cc-muted hover:text-cc-fg"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" hidden={active !== t.id} className="pt-8">{t.panel}</div>
      ))}
    </div>
  );
}
