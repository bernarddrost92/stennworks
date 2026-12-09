import Link from "next/link";
import { site } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-32 border-t border-line">
      <div className="mx-auto max-w-7xl px-5 md:px-8 pt-16 pb-10">
        <p className="heading text-[clamp(2.5rem,8vw,6.5rem)] leading-[0.9]">
          Laag voor laag<span className="text-brand">.</span>
        </p>
        <div className="mt-14 grid gap-10 md:grid-cols-4 text-sm">
          <div className="md:col-span-2 max-w-sm text-muted leading-relaxed">
            StennWorks print cadeaus, handige spullen en speelgoed in {site.place}. Alles wordt pas gemaakt als jij het bestelt.
          </div>
          <div>
            <p className="eyebrow mb-4">Winkel</p>
            <ul className="space-y-2.5">
              <li><Link className="hover:text-brand" href="/collectie/cadeaus-op-maat">Cadeaus op maat</Link></li>
              <li><Link className="hover:text-brand" href="/collectie/wonen-en-handig">Wonen &amp; handig</Link></li>
              <li><Link className="hover:text-brand" href="/kids">Kids</Link></li>
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4">StennWorks</p>
            <ul className="space-y-2.5">
              <li><Link className="hover:text-brand" href="/over-stenn">Over Stenn</Link></li>
              <li><Link className="hover:text-brand" href="/contact">Contact</Link></li>
              <li className="text-muted">Voorwaarden &amp; privacy (volgt)</li>
            </ul>
          </div>
        </div>
        <div className="mt-14 pt-6 border-t border-line flex flex-col sm:flex-row gap-2 justify-between text-xs text-muted">
          <span>© {new Date().getFullYear()} {site.name} · {site.place} · KvK-gegevens volgen</span>
          <span>Voorbeeldwebsite · sfeerfoto&apos;s via Unsplash · prijzen voorlopig</span>
        </div>
      </div>
    </footer>
  );
}
