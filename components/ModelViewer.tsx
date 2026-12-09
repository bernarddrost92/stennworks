"use client";

import { useEffect, useRef, useState } from "react";
import type { ModelKind } from "@/lib/three/models";
import type { Look } from "@/lib/three/studio";

type Viewer = { show: (k: ModelKind, l: Look, t?: string, keep?: boolean) => Promise<void>; dispose: () => void };

// Draaibaar 3D-model. Kleur en naam veranderen live mee.
export default function ModelViewer({
  kind,
  look,
  text = "",
  className = "",
  hint = true,
  autoRotate = true,
}: {
  kind: ModelKind;
  look: Look;
  text?: string;
  className?: string;
  hint?: boolean;
  autoRotate?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const first = useRef(true);
  const key = JSON.stringify([kind, look, text]);

  useEffect(() => {
    let alive = true;
    import("@/lib/three/render")
      .then((m) => {
        if (!alive || !canvas.current) return;
        viewer.current = m.createViewer(canvas.current, { autoRotate });
        return viewer.current.show(kind, look, text).then(() => alive && setReady(true));
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
      viewer.current?.dispose();
      viewer.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = window.setTimeout(() => viewer.current?.show(kind, look, text, true), 120);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <div className={`relative overflow-hidden studio-bg ${className}`}>
      {!ready && !failed && <div className="absolute inset-0 shimmer" aria-hidden="true" />}
      <canvas ref={canvas} className={`absolute inset-0 h-full w-full touch-pan-y transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`} />
      {hint && ready && (
        <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-3 rounded-pill bg-black/55 backdrop-blur px-3 py-1.5 text-[0.7rem] text-white whitespace-nowrap">
          ↻ Draai het 3D-model
        </span>
      )}
    </div>
  );
}
