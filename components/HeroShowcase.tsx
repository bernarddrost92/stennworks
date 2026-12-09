"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ModelViewer from "./ModelViewer";
import type { ModelKind } from "@/lib/three/models";
import type { Look } from "@/lib/three/studio";

export type ShowItem = { kind: ModelKind; look: Look; name: string; href: string; text?: string };

// Draaiend 3D-model in de hero dat elke paar seconden wisselt.
export default function HeroShowcase({ items }: { items: ShowItem[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % items.length), 5000);
    return () => window.clearInterval(t);
  }, [paused, items.length]);
  const it = items[i];
  return (
    <div className="relative" onPointerDown={() => setPaused(true)}>
      <ModelViewer kind={it.kind} look={it.look} text={it.text} className="aspect-square rounded-world" hint={false} />
      <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3">
        <Link href={it.href} className="rounded-pill bg-surface/90 backdrop-blur px-4 py-2 text-sm font-medium hover:bg-surface">
          {it.name} →
        </Link>
        <div className="flex gap-1.5 rounded-pill bg-surface/80 backdrop-blur px-3 py-2.5">
          {items.map((x, k) => (
            <button
              key={x.name}
              aria-label={x.name}
              onClick={() => { setI(k); setPaused(true); }}
              className={`h-1.5 rounded-full transition-all ${k === i ? "w-5 bg-ink" : "w-1.5 bg-ink/30"}`}
            />
          ))}
        </div>
      </div>
      <span className="absolute left-3 top-3 rounded-pill bg-surface/90 backdrop-blur px-3 py-1 text-[0.68rem] font-medium">
        ↻ Echt 3D · draai met je vinger
      </span>
    </div>
  );
}
