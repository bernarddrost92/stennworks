"use client";

import { useState } from "react";

// Tabbladen op de homepage. De inhoud wordt op de server gemaakt, hier wisselen we alleen van tab.
export default function HomeTabs({ tabs, panels }: { tabs: { id: string; label: string; dot?: string }[]; panels: React.ReactNode[] }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div role="tablist" className="no-scrollbar -mx-5 px-5 md:mx-0 md:px-0 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={active === i}
            onClick={() => setActive(i)}
            className={`shrink-0 inline-flex items-center gap-2 rounded-pill border px-4 py-2.5 text-sm font-medium transition-colors ${
              active === i ? "bg-ink text-bg border-ink" : "border-line hover:border-ink"
            }`}
          >
            {t.dot && <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.dot }} />}
            {t.label}
          </button>
        ))}
      </div>
      {panels.map((p, i) => (
        <div key={tabs[i].id} role="tabpanel" hidden={active !== i} className="mt-6">
          {p}
        </div>
      ))}
    </div>
  );
}
