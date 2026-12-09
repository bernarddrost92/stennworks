"use client";

import { useWorld } from "./WorldShell";
import type { World } from "@/lib/site";

export default function WorldLink({
  href,
  target,
  className,
  children,
}: {
  href: string;
  target: World;
  className?: string;
  children: React.ReactNode;
}) {
  const { goToWorld } = useWorld();
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        goToWorld(href, target);
      }}
    >
      {children}
    </a>
  );
}
