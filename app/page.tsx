import Link from "next/link";
import HeroShowcase, { type ShowItem } from "@/components/HeroShowcase";
import HomeTabs from "@/components/HomeTabs";
import ModelImage from "@/components/ModelImage";
import PrinterStatus from "@/components/PrinterStatus";
import ProductCard from "@/components/ProductCard";
import WorldLink from "@/components/WorldLink";
import { getProduct, kidsProducts, products, productsIn, productsTagged, type Product } from "@/lib/catalog";
import { lookFor, site, worlds, type World } from "@/lib/site";

const pick = (slugs: string[]) => slugs.map((s) => getProduct(s)).filter(Boolean) as Product[];

const showcase: ShowItem[] = [
  { kind: "dragon", look: lookFor("Zwart-oranje", "jongen"), name: "Flexi-draak", href: "/kids/jongen/flexi-draak?kleur=Zwart-oranje" },
  { kind: "clicker", look: lookFor("Roze glitter", "meisje"), name: "Fidget-klikker", href: "/kids/meisje/fidget-klikker?kleur=Roze%20glitter" },
  { kind: "lineart", look: lookFor("Zand", "standaard"), name: "Familieportret", href: "/product/lijntekening-van-jouw-foto" },
  { kind: "keychain", look: lookFor("Salie", "standaard"), name: "Naam-sleutelhanger", href: "/product/naam-sleutelhanger", text: "Stenn" },
  { kind: "vase", look: lookFor("Terracotta", "standaard"), name: "Golvende vaas", href: "/product/golvende-vaas" },
];

type Item = { p: Product; world: World; color?: string };

function Grid({ items, more }: { items: Item[]; more?: { href: string; label: string } }) {
  return (
    <>
      <div className="grid gap-x-4 gap-y-8 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {items.map(({ p, world, color }) => (
          <ProductCard
            key={p.slug + world}
            product={p}
            world={world}
            color={color}
            href={world === "standaard" ? `/product/${p.slug}` : `/kids/${world}/${p.slug}`}
          />
        ))}
      </div>
      {more && (
        <div className="mt-8 text-center">
          <Link href={more.href} className="btn btn-ghost">{more.label} →</Link>
        </div>
      )}
    </>
  );
}

const inWorld = (list: Product[], world: "meisje" | "jongen"): Item[] =>
  list.map((p, i) => ({ p, world, color: worlds[world].colors[i % worlds[world].colors.length] }));

export default function Home() {
  const fidgets = productsTagged("fidget");
  const tabs = [
    { id: "populair", label: "Populair" },
    { id: "fidgets", label: "Fidgets & klikkers" },
    { id: "glitter", label: "Glitterwereld", dot: "#f27bb0" },
    { id: "stoer", label: "Stoere Werkplaats", dot: "#ff7a1a" },
    { id: "cadeaus", label: "Cadeaus op maat" },
    { id: "wonen", label: "Wonen & handig" },
  ];
  const panels = [
    <Grid key="p" items={pick(["lijntekening-van-jouw-foto", "fidget-klikker", "flexi-draak", "golvende-vaas", "naam-sleutelhanger", "fidget-spinner", "waxinelichthouder", "hartjesdoosje"]).map((p) => ({ p, world: "standaard" as World }))} />,
    <Grid
      key="f"
      items={fidgets.map((p, i) => {
        const w = i % 2 === 0 ? ("meisje" as const) : ("jongen" as const);
        return { p, world: w, color: worlds[w].colors[Math.floor(i / 2) % 4] };
      })}
    />,
    <div key="g" data-world="meisje" className="rounded-world bg-bg text-ink p-4 md:p-6">
      <p className="heading text-2xl md:text-3xl mb-5">Glitterwereld ✦</p>
      <Grid items={inWorld(kidsProducts("meisje").slice(0, 8), "meisje")} more={{ href: "/kids/meisje", label: "Naar de Glitterwereld" }} />
    </div>,
    <div key="s" data-world="jongen" className="rounded-world bg-bg text-ink p-4 md:p-6">
      <p className="heading text-2xl md:text-3xl mb-5">Stoere Werkplaats</p>
      <Grid items={inWorld(kidsProducts("jongen").slice(0, 8), "jongen")} more={{ href: "/kids/jongen", label: "Naar de Werkplaats" }} />
    </div>,
    <Grid key="c" items={productsIn("cadeaus").slice(0, 8).map((p) => ({ p, world: "standaard" as World }))} more={{ href: "/collectie/cadeaus-op-maat", label: "Alle cadeaus op maat" }} />,
    <Grid key="w" items={productsIn("wonen").slice(0, 8).map((p) => ({ p, world: "standaard" as World }))} more={{ href: "/collectie/wonen-en-handig", label: "Alles voor in huis" }} />,
  ];

  const faq = [
    {
      q: "Hoe werkt het?",
      a: (
        <ol className="space-y-3">
          {[
            ["Jij kiest", "een product, een kleur en eventueel je naam, tekst of foto."],
            ["Stenn print", "het laag voor laag, 0,2 millimeter per keer."],
            ["Stenn controleert", "elke print en werkt hem netjes af."],
            ["Jij krijgt het", "thuisgestuurd, of je haalt het op in Heerde."],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3">
              <span className="text-brand font-semibold tabular-nums">0{i + 1}</span>
              <span><span className="text-ink font-medium">{t}</span> {d}</span>
            </li>
          ))}
        </ol>
      ),
    },
    {
      q: "Waarom StennWorks?",
      a: (
        <p>
          Stenn kreeg een 3D-printer en wilde er meteen iets mee doen. Zijn doel:{" "}
          <span className="text-ink font-medium">zoveel mogelijk dingen maken waar mensen blij van worden.</span> Hij kiest de
          ontwerpen en kleuren en controleert elke print. Zijn familie helpt met de website, het inpakken en versturen.{" "}
          <Link href="/over-stenn" className="underline underline-offset-4">Lees het hele verhaal</Link>.
        </p>
      ),
    },
    { q: "Hoeveel bestellingen kan Stenn aan?", a: <PrinterStatus variant="compact" /> },
    {
      q: "Bestellen, betalen en verzenden",
      a: (
        <p>
          Kies een product en klik op “Bestel bij Stenn”. Je krijgt een bericht terug met de betaalgegevens. Binnenkort betaal je
          direct met iDEAL. Verzenden kan door heel Nederland, ophalen in {site.place} kan ook.
        </p>
      ),
    },
    {
      q: "Iets speciaals laten maken?",
      a: (
        <p>
          Bijna alles kan geprint worden: een eigen naam, kleur of een idee dat je zelf hebt bedacht.{" "}
          <Link href="/contact" className="underline underline-offset-4">Stuur Stenn een bericht</Link>, hij denkt graag mee.
        </p>
      ),
    },
  ];

  return (
    <>
      {/* HERO: compact, met echt 3D-model */}
      <section className="mx-auto max-w-7xl px-5 md:px-8 pt-6 md:pt-12 grid gap-6 md:gap-12 md:grid-cols-[1.05fr_1fr] items-center">
        <div className="order-2 md:order-1">
          <p className="rise eyebrow">StennWorks · 3D-geprint in {site.place}</p>
          <h1 className="rise rise-2 heading mt-4 text-[clamp(2.3rem,5.6vw,4.9rem)] leading-[0.95]">
            Gemaakt door Stenn. <span className="serif text-brand">Laag voor laag.</span>
          </h1>
          <p className="rise rise-3 mt-5 max-w-lg text-muted leading-relaxed">
            Fidgets, flexi-draken, cadeaus met jouw naam en mooie dingen voor in huis. Alles komt uit Stenn&apos;s eigen
            3D-printer, in de kleur die jij kiest.
          </p>
          <div className="rise rise-4 mt-6 flex flex-wrap gap-3">
            <Link href="#ontdek" className="btn btn-primary">Ontdek wat Stenn maakt</Link>
            <Link href="/contact" className="btn btn-ghost">Bericht aan Stenn</Link>
          </div>
          <p className="rise rise-4 mt-5 inline-flex items-center gap-2 text-sm text-muted">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Nog {site.printer.capacity - site.printer.booked} van {site.printer.capacity} printplekken vrij deze week
          </p>
        </div>
        <div className="order-1 md:order-2">
          <HeroShowcase items={showcase} />
        </div>
      </section>

      {/* ONTDEK: tabbladen */}
      <section id="ontdek" className="mx-auto max-w-7xl px-5 md:px-8 mt-14 md:mt-20 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
          <h2 className="heading text-[clamp(1.8rem,3.4vw,2.8rem)] leading-none">Wat Stenn kan printen</h2>
          <p className="text-sm text-muted">{products.length} ontwerpen · elk in jouw kleur</p>
        </div>
        <HomeTabs tabs={tabs} panels={panels} />
      </section>

      {/* KIDS */}
      <section className="mx-auto max-w-7xl px-5 md:px-8 mt-14 md:mt-20">
        <div className="grid grid-cols-2 gap-3 md:gap-4">
          {(
            [
              { w: "meisje", title: "Glitterwereld", kind: "clicker", color: "Roze glitter", sub: "Roze, glitter & klikkers" },
              { w: "jongen", title: "Stoere Werkplaats", kind: "dragon", color: "Zwart-oranje", sub: "Draken, raketten & spinners" },
            ] as const
          ).map((k) => (
            <WorldLink key={k.w} href={`/kids/${k.w}`} target={k.w} className="group block">
              <div data-world={k.w} className="rounded-world overflow-hidden bg-bg">
                <ModelImage kind={k.kind} look={lookFor(k.color, k.w)} alt={k.title} className="aspect-[4/3] md:aspect-[16/9]" imgClassName="transition-transform duration-700 group-hover:scale-105" />
                <div className="p-4 md:p-6 flex items-end justify-between gap-3 text-ink">
                  <div>
                    <p className="heading text-xl md:text-3xl leading-none">{k.title}</p>
                    <p className="text-xs md:text-sm text-muted mt-1.5">{k.sub}</p>
                  </div>
                  <span className="hidden sm:grid h-10 w-10 shrink-0 rounded-full bg-brand text-brand-ink place-items-center transition-transform group-hover:translate-x-1">→</span>
                </div>
              </div>
            </WorldLink>
          ))}
        </div>
      </section>

      {/* MEER WETEN: uitklappen */}
      <section className="mx-auto max-w-7xl px-5 md:px-8 mt-14 md:mt-20 grid gap-8 md:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="heading text-[clamp(1.8rem,3.4vw,2.8rem)] leading-none">Goed om te weten</h2>
          <p className="mt-4 text-muted max-w-sm">Klik op een vraag om hem open te klappen.</p>
          <Link href="/contact" className="btn btn-accent mt-6 hidden md:inline-flex">Stuur Stenn een bericht</Link>
        </div>
        <div className="border-t border-line">
          {faq.map((f, i) => (
            <details key={f.q} className="group border-b border-line" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="h-8 w-8 shrink-0 rounded-full border border-line grid place-items-center text-base transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="pb-6 text-muted leading-relaxed">{f.a}</div>
            </details>
          ))}
          <Link href="/contact" className="btn btn-accent mt-6 w-full md:hidden">Stuur Stenn een bericht</Link>
        </div>
      </section>
    </>
  );
}
