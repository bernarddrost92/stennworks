"use client";

import Link from "next/link";
import { useWorld } from "./WorldShell";
import { site } from "@/lib/site";

export default function Logo({ light = false }: { light?: boolean }) {
  const { world } = useWorld();
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${site.name} – home`}>
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <rect x="2" y="18" width="22" height="4" rx="1" fill={light ? "#fff" : "var(--ink)"} />
        <rect x="5" y="12" width="16" height="4" rx="1" fill={light ? "#fff" : "var(--ink)"} opacity="0.7" />
        <rect x="8" y="6" width="10" height="4" rx="1" fill="var(--brand)" />
      </svg>
      <span className={`heading text-[1.15rem] leading-none ${light ? "text-white" : ""}`}>
        StennWorks
        {world !== "standaard" && (
          <span className="ml-2 align-middle text-[0.62rem] font-semibold tracking-[0.12em] uppercase text-brand">
            {world === "glitter" ? "Glitter Lab" : "Power Lab"}
          </span>
        )}
      </span>
    </Link>
  );
}
