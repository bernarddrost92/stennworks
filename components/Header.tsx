"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { site } from "@/lib/site";

const nav = [
  { href: "/collectie/cadeaus-op-maat", label: "Cadeaus op maat" },
  { href: "/collectie/wonen-en-handig", label: "Wonen & handig" },
  { href: "/kids", label: "Kids" },
  { href: "/over-stenn", label: "Over Stenn" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const overHero = pathname === "/" && !scrolled && !open;
  const free = site.printer.capacity - site.printer.booked;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`${pathname === "/" ? "fixed" : "sticky"} top-0 inset-x-0 z-40 transition-colors duration-300 ${overHero ? "bg-transparent" : "bg-bg/90 backdrop-blur border-b border-line"}`}>
      <div className="mx-auto max-w-7xl px-5 md:px-8 h-16 flex items-center justify-between gap-6">
        <Logo light={overHero} />
        <nav className={`hidden md:flex items-center gap-8 text-[0.9rem] ${overHero ? "text-white" : ""}`}>
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`transition-opacity hover:opacity-60 ${pathname.startsWith(n.href) ? "underline underline-offset-[6px] decoration-brand decoration-2" : ""}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <span className={`hidden lg:inline-flex items-center gap-2 text-xs ${overHero ? "text-white/80" : "text-muted"}`}>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {site.printer.open ? `Nog ${free} printplekken deze week` : "Printer vol"}
          </span>
          <Link href="/contact" className={`btn hidden sm:inline-flex !py-2.5 !px-4 text-sm ${overHero ? "btn-light" : "btn-primary"}`}>
            Bericht aan Stenn
          </Link>
          <button
            className={`md:hidden p-2 -mr-2 ${overHero ? "text-white" : ""}`}
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={open}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav className="md:hidden border-t border-line px-5 py-2 flex flex-col bg-bg">
          {[...nav, { href: "/contact", label: "Bericht aan Stenn" }].map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="py-4 text-lg heading border-b border-line last:border-0">
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
