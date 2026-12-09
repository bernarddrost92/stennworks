"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { World } from "@/lib/site";

type Ctx = { world: World; goToWorld: (href: string, target: World) => void };
const WorldContext = createContext<Ctx>({ world: "standaard", goToWorld: () => {} });

export function useWorld() {
  return useContext(WorldContext);
}

export function worldFromPath(pathname: string): World {
  if (pathname.startsWith("/kids/glitter")) return "glitter";
  if (pathname.startsWith("/kids/power")) return "power";
  return "standaard";
}

const layerColors: Record<World, string[]> = {
  glitter: ["#d6467f", "#e877a3", "#f4dde6", "#fbf1f4", "#d6467f", "#e877a3", "#f4dde6", "#fbf1f4"],
  power: ["#ff7a1a", "#151b24", "#0d1117", "#ff7a1a", "#151b24", "#0d1117", "#ff7a1a", "#151b24"],
  standaard: ["#141414", "#d9542b", "#ebe6dd", "#f5f2ec", "#141414", "#d9542b", "#ebe6dd", "#f5f2ec"],
};

export default function WorldShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const world = worldFromPath(pathname);
  const [overlay, setOverlay] = useState<{ phase: "in" | "out"; target: World } | null>(null);
  const pending = useRef<string | null>(null);

  const goToWorld = useCallback(
    (href: string, target: World) => {
      if (href === pathname) return;
      pending.current = href;
      setOverlay({ phase: "in", target });
      window.setTimeout(() => router.push(href), 650);
    },
    [pathname, router]
  );

  useEffect(() => {
    if (pending.current && pending.current === pathname) {
      pending.current = null;
      window.scrollTo({ top: 0 });
      setOverlay((o) => (o ? { ...o, phase: "out" } : null));
      const t = window.setTimeout(() => setOverlay(null), 700);
      return () => window.clearTimeout(t);
    }
  }, [pathname]);

  return (
    <WorldContext.Provider value={{ world, goToWorld }}>
      <div data-world={world} className="world-root min-h-screen flex flex-col">
        {children}
      </div>
      {overlay && (
        <div className={`print-overlay ${overlay.phase}`} aria-hidden="true">
          {layerColors[overlay.target].map((c, i) => (
            <span key={i} style={{ background: c, animationDelay: `${i * 45}ms` }} />
          ))}
        </div>
      )}
    </WorldContext.Provider>
  );
}
