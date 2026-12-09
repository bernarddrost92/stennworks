"use client";

import { useEffect, useRef, useState } from "react";
import type { ModelKind } from "@/lib/three/models";
import type { Look } from "@/lib/three/studio";

// Productfoto gemaakt van het 3D-model. Wordt pas gemaakt als het kaartje in beeld komt.
export default function ModelImage({
  kind,
  look,
  text = "",
  alt,
  className = "",
  imgClassName = "",
}: {
  kind: ModelKind;
  look: Look;
  text?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const key = JSON.stringify([kind, look, text]);

  useEffect(() => {
    let alive = true;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        import("@/lib/three/render")
          .then((m) => m.snapshot(kind, look, text))
          .then((s) => alive && setSrc(s))
          .catch(() => {});
      },
      { rootMargin: "300px" }
    );
    io.observe(el);
    return () => {
      alive = false;
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <div ref={ref} className={`relative overflow-hidden studio-bg ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className={`absolute inset-0 h-full w-full object-cover fade-in ${imgClassName}`} />
      ) : (
        <div className="absolute inset-0 shimmer" aria-hidden="true" />
      )}
    </div>
  );
}
