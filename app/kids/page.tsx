import ModelImage from "@/components/ModelImage";
import ProductCard from "@/components/ProductCard";
import WorldLink from "@/components/WorldLink";
import { productsTagged } from "@/lib/catalog";
import { lookFor, worlds } from "@/lib/site";

export const metadata = { title: "Kids – kies jouw lab" };

const labs = [
  { key: "glitter" as const, models: ["clicker", "octopus"] as const, colors: ["Roze glitter", "Lila"], font: { fontFamily: "'Fredoka Variable', sans-serif" } },
  { key: "power" as const, models: ["dragon", "spinner"] as const, colors: ["Zwart-oranje", "Blauw"], font: { fontFamily: "'Space Grotesk Variable', sans-serif", textTransform: "uppercase" as const } },
];

export default function KidsPortal() {
  const fidgets = productsTagged("fidget").slice(0, 4);
  return (
    <div className="mx-auto max-w-7xl px-5 md:px-8 pt-14">
      <div className="grid gap-6 md:grid-cols-[1fr_auto] items-end border-b border-line pb-10">
        <div>
          <p className="eyebrow">Kids</p>
          <h1 className="heading mt-4 text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">
            Welk lab <span className="serif">past bij jou?</span>
          </h1>
        </div>
        <p className="text-muted max-w-sm leading-relaxed">
          Kies een lab en de hele winkel verandert mee. Iedereen mag alles kiezen: wisselen kan altijd.
        </p>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {labs.map((l) => {
          const w = worlds[l.key];
          return (
            <WorldLink key={l.key} href={`/kids/${l.key}`} target={l.key} className="group block">
              <div data-world={l.key} className="rounded-world overflow-hidden bg-bg text-ink border border-line">
                <div className="grid grid-cols-2">
                  {l.models.map((m, i) => (
                    <ModelImage key={m} kind={m} look={lookFor(l.colors[i], l.key)} alt={`${w.title}: voorbeeld`} className="aspect-square" imgClassName="transition-transform duration-700 group-hover:scale-105" />
                  ))}
                </div>
                <div className="p-6 md:p-8">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted">{w.tagline}</p>
                  <p className="mt-3 text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[0.95] font-bold" style={l.font}>{w.title}</p>
                  <p className="mt-3 text-muted max-w-md">{w.intro}</p>
                  <span className="btn btn-accent mt-6">Naar het {w.title} →</span>
                </div>
              </div>
            </WorldLink>
          );
        })}
      </div>

      <section className="mt-20">
        <h2 className="heading text-[clamp(1.8rem,3.4vw,2.8rem)] leading-none">Populair op het schoolplein</h2>
        <p className="text-muted mt-3">Klikkers en fidgets: lekker voor onrustige handen.</p>
        <div className="mt-8 grid gap-x-4 gap-y-9 grid-cols-2 lg:grid-cols-4">
          {fidgets.map((p, i) => {
            const w = i % 2 === 0 ? ("glitter" as const) : ("power" as const);
            const color = worlds[w].colors[i % 4];
            return <ProductCard key={p.slug} product={p} world={w} color={color} href={`/kids/${w}/${p.slug}`} />;
          })}
        </div>
      </section>
    </div>
  );
}
