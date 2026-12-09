import Link from "next/link";
import HeroShowcase, { type ShowItem } from "@/components/HeroShowcase";
import HomeTabs from "@/components/HomeTabs";
import Img from "@/components/Img";
import ModelImage from "@/components/ModelImage";
import PrinterStatus from "@/components/PrinterStatus";
import ProductCard from "@/components/ProductCard";
import WorldLink from "@/components/WorldLink";
import { getProduct, kidsProducts, products, productsIn, productsTagged, type Product } from "@/lib/catalog";
import { photo } from "@/lib/photos";
import { lookFor, site, worlds, type World } from "@/lib/site";

const pick = (slugs: string[]) => slugs.map((s) => getProduct(s)).filter(Boolean) as Product[];

const showcase: ShowItem[] = [
  { kind: "lineart", look: lookFor("Zand", "standaard"), name: "Familieportret", href: "/product/lijntekening-van-jouw-foto" },
  { kind: "dragon", look: lookFor("Zwart-oranje", "power"), name: "Flexi-draak", href: "/kids/power/flexi-draak?kleur=Zwart-oranje" },
  { kind: "clicker", look: lookFor("Roze glitter", "glitter"), name: "Fidget-klikker", href: "/kids/glitter/fidget-klikker?kleur=Roze%20glitter" },
  { kind: "keychain", look: lookFor("Salie", "standaard"), name: "Naam-sleutelhanger", href: "/product/naam-sleutelhanger", text: "Stenn" },
  { kind: "vase", look: lookFor("Terracotta", "standaard"), name: "Golvende vaas", href: "/product/golvende-vaas" },
];

const steps = [
  { n: "01", t: "Jij kiest", d: "Een product, een kleur en eventueel je naam, tekst of foto.", key: "filament" },
  { n: "02", t: "Stenn print", d: "Laag voor laag, 0,2 millimeter per keer. Een draak duurt zo'n drie uur.", key: "printen" },
  { n: "03", t: "Controle & afwerking", d: "Stenn haalt de print van de plaat, checkt alles en werkt het netjes af.", key: "detail" },
  { n: "04", t: "Bij jou thuis", d: "Met zorg ingepakt en verstuurd, of op te halen in Heerde.", key: "werkplaats" },
];

const ticker = [
  "Pas geprint als jij bestelt",
  "Gemaakt in Heerde",
  "Met jouw naam of foto",
  "Fidgets in elke kleur",
  "Eén printer, één maker",
  "Geen voorraad, geen verspilling",
];

type Item = { p: Product; world: World; color?: string };

function Grid({ items, more }: { items: Item[]; more?: { href: string; label: string } }) {
  return (
    <>
      <div className="grid gap-x-4 gap-y-9 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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
        <div className="mt-9 text-center">
          <Link href={more.href} className="btn btn-ghost">{more.label} →</Link>
        </div>
      )}
    </>
  );
}

const inWorld = (list: Product[], world: "glitter" | "power"): Item[] =>
  list.map((p, i) => ({ p, world, color: worlds[world].colors[i % worlds[world].colors.length] }));

export default function Home() {
  const hero = photo("hero");
  const fidgets = productsTagged("fidget");

  const tabs = [
    { id: "populair", label: "Populair" },
    { id: "portret", label: "Familieportretten" },
    { id: "fidgets", label: "Fidgets & klikkers" },
    { id: "glitter", label: "Glitter Lab", dot: "#f27bb0" },
    { id: "power", label: "Power Lab", dot: "#ff7a1a" },
    { id: "wonen", label: "Wonen & handig" },
  ];
  const panels = [
    <Grid
      key="p"
      items={pick(["lijntekening-van-jouw-foto", "fidget-klikker", "flexi-draak", "golvende-vaas", "naam-sleutelhanger", "lijntekening-in-hart", "fidget-spinner", "hartjesdoosje"]).map((p) => ({ p, world: "standaard" as World }))}
      more={{ href: "/collectie/cadeaus-op-maat", label: "Bekijk alle cadeaus" }}
    />,
    <Grid
      key="lp"
      items={pick(["lijntekening-van-jouw-foto", "lijntekening-in-hart", "lijntekening-stel", "lijntekening-opa-en-oma"]).map((p) => ({ p, world: "standaard" as World }))}
      more={{ href: "/product/lijntekening-van-jouw-foto", label: "Maak jullie eigen portret" }}
    />,
    <Grid
      key="f"
      items={fidgets.map((p, i) => {
        const w = i % 2 === 0 ? ("glitter" as const) : ("power" as const);
        return { p, world: w, color: worlds[w].colors[Math.floor(i / 2) % 4] };
      })}
    />,
    <div key="g" data-world="glitter" className="rounded-world bg-bg text-ink p-4 md:p-7">
      <p className="heading text-2xl md:text-3xl">Glitter Lab ✦</p>
      <p className="text-muted mt-1 mb-6">{worlds.glitter.tagline}</p>
      <Grid items={inWorld(kidsProducts("glitter").slice(0, 8), "glitter")} more={{ href: "/kids/glitter", label: "Naar het Glitter Lab" }} />
    </div>,
    <div key="s" data-world="power" className="rounded-world bg-bg text-ink p-4 md:p-7">
      <p className="heading text-2xl md:text-3xl">Power Lab ⚡</p>
      <p className="text-muted mt-1 mb-6">{worlds.power.tagline}</p>
      <Grid items={inWorld(kidsProducts("power").slice(0, 8), "power")} more={{ href: "/kids/power", label: "Naar het Power Lab" }} />
    </div>,
    <Grid key="w" items={productsIn("wonen").slice(0, 8).map((p) => ({ p, world: "standaard" as World }))} more={{ href: "/collectie/wonen-en-handig", label: "Alles voor in huis" }} />,
  ];

  const collections: { href: string; t: string; d: string; model: Product["model"]; color: string; world: World }[] = [
    { href: "/collectie/cadeaus-op-maat", t: "Cadeaus op maat", d: "Portretten, namen & meer", model: "lineart", color: "Zand", world: "standaard" },
    { href: "/collectie/wonen-en-handig", t: "Wonen & handig", d: "Vazen, houders & decor", model: "vase", color: "Terracotta", world: "standaard" },
    { href: "/kids/glitter", t: "Glitter Lab", d: "Glitter, pastel & klikkers", model: "clicker", color: "Roze glitter", world: "glitter" },
    { href: "/kids/power", t: "Power Lab", d: "Draken, spinners & raketten", model: "rocket", color: "Zwart-oranje", world: "power" },
  ];

  const faq = [
    {
      q: "Hoe bestel ik?",
      a: (
        <p>
          Kies een product, een kleur en eventueel je naam of foto, en klik op “Bestel bij Stenn”. Je krijgt een bericht terug met
          de betaalgegevens. Binnenkort betaal je direct met iDEAL.
        </p>
      ),
    },
    {
      q: "Hoe lang duurt het?",
      a: <p>Stenn print alles pas als jij bestelt. Meestal ligt je bestelling binnen een week bij je op de mat, of je haalt het op in {site.place}.</p>,
    },
    {
      q: "Hoe werkt een familieportret?",
      a: (
        <p>
          Je stuurt een foto. Wij maken er een lijntekening van en je krijgt eerst een digitale proef. Pas als jij hem goedkeurt,
          print Stenn het portret en zet hij het op een houten voet met jouw tekst.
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
      {/* HERO */}
      <section className="relative h-[92svh] min-h-[620px] w-full overflow-hidden bg-[#141414] text-white">
        <Img photo={hero} label="Foto van Stenn aan de printer" className="absolute inset-0" imgClassName="slowzoom" eager />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/30" />
        <div className="relative z-10 mx-auto max-w-7xl h-full px-5 md:px-8 flex flex-col justify-end pb-10 md:pb-16">
          <div className="grid gap-10 lg:grid-cols-[1fr_340px] items-end">
            <div>
              <p className="rise text-xs uppercase tracking-[0.2em] text-white/70">StennWorks · 3D-geprint in {site.place}</p>
              <h1 className="rise rise-2 heading mt-5 text-[clamp(2.9rem,8vw,7rem)] leading-[0.92]">
                Gemaakt door Stenn.
                <br />
                <span className="serif text-[1.08em]">Laag voor laag.</span>
              </h1>
              <p className="rise rise-3 mt-6 max-w-xl text-lg text-white/80 leading-relaxed">
                Familieportretten, fidgets, flexi-draken en mooie dingen voor in huis. Elk stuk komt uit Stenn&apos;s eigen
                3D-printer, in de kleur die jij kiest.
              </p>
              <div className="rise rise-4 mt-8 flex flex-wrap gap-3">
                <Link href="#ontdek" className="btn btn-light">Bekijk de collectie</Link>
                <Link href="/contact" className="btn btn-outline-light">Stuur Stenn een bericht</Link>
              </div>
            </div>
            <div className="rise rise-4 hidden lg:block">
              <PrinterStatus variant="glass" />
            </div>
          </div>
        </div>
        {hero?.stock && (
          <span className="absolute right-4 top-20 z-10 rounded-pill bg-black/40 backdrop-blur px-3 py-1 text-[0.68rem] text-white/80">
            Sfeerfoto · foto van Stenn volgt
          </span>
        )}
      </section>

      {/* LINT */}
      <div className="border-b border-line overflow-hidden">
        <div className="marquee flex w-max gap-12 py-4 text-sm text-muted">
          {[...ticker, ...ticker, ...ticker, ...ticker].map((t, i) => (
            <span key={i} className="flex items-center gap-12 whitespace-nowrap">
              {t} <span className="text-brand">●</span>
            </span>
          ))}
        </div>
      </div>

      {/* INTRO */}
      <section className="mx-auto max-w-7xl px-5 md:px-8 py-20 md:py-28 grid gap-12 lg:grid-cols-[1.25fr_1fr] items-center">
        <div>
          <p className="eyebrow">Over StennWorks</p>
          <p className="heading mt-6 text-[clamp(1.9rem,3.6vw,3.2rem)] leading-[1.08]">
            Stenn kreeg een 3D-printer en wilde er meteen iets mee doen: <span className="serif">dingen maken waar mensen blij van worden.</span>
          </p>
          <p className="mt-6 max-w-xl text-muted leading-relaxed">
            Hij kiest de ontwerpen, stelt de kleuren in en controleert elke print. Zijn familie helpt met de website, het inpakken en
            het versturen. Zo krijg jij iets wat nergens anders te koop is.
          </p>
          <Link href="/over-stenn" className="mt-8 inline-flex items-center gap-2 font-medium border-b border-ink pb-1 hover:text-brand hover:border-brand">
            Lees het verhaal van Stenn →
          </Link>
        </div>
        <Img photo={photo("stenn")} label="Stenn in zijn werkplaats" className="aspect-[4/3] lg:aspect-[4/5] rounded-world" />
      </section>

      {/* COLLECTIES */}
      <section id="collectie" className="mx-auto max-w-7xl px-5 md:px-8 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="heading text-[clamp(2rem,4vw,3.4rem)] leading-none">Wat Stenn maakt</h2>
          <p className="text-muted max-w-sm">Vier werelden, één printer. Kies waar je naar op zoek bent.</p>
        </div>
        <div className="mt-10 grid gap-3 md:gap-4 grid-cols-2 lg:grid-cols-4">
          {collections.map((c) => {
            const inner = (
              <>
                <ModelImage
                  kind={c.model}
                  look={lookFor(c.color, c.world)}
                  alt={c.t}
                  className="aspect-[3/4]"
                  imgClassName="transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 md:p-6 text-white flex items-end justify-between gap-3">
                  <div>
                    <p className="heading text-base sm:text-xl md:text-2xl leading-tight !text-white">{c.t}</p>
                    <p className="hidden sm:block text-xs md:text-sm text-white/80 mt-1">{c.d}</p>
                  </div>
                  <span className="hidden sm:grid h-10 w-10 shrink-0 rounded-full bg-white text-[#141414] place-items-center transition-transform group-hover:translate-x-1">→</span>
                </div>
              </>
            );
            return c.world === "standaard" ? (
              <Link key={c.href} href={c.href} className="group relative block rounded-world overflow-hidden">{inner}</Link>
            ) : (
              <WorldLink key={c.href} href={c.href} target={c.world} className="group relative block rounded-world overflow-hidden">
                <div data-world={c.world}>{inner}</div>
              </WorldLink>
            );
          })}
        </div>
      </section>

      {/* ONTDEK: tabbladen met producten */}
      <section id="ontdek" className="mx-auto max-w-7xl px-5 md:px-8 mt-24 md:mt-32 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <p className="eyebrow">De collectie</p>
            <h2 className="heading mt-3 text-[clamp(2rem,4vw,3.4rem)] leading-none">Favorieten uit de printer</h2>
          </div>
          <p className="text-sm text-muted">{products.length} ontwerpen · elk in jouw kleur</p>
        </div>
        <HomeTabs tabs={tabs} panels={panels} />
      </section>

      {/* ECHT 3D */}
      <section className="mx-auto max-w-7xl px-5 md:px-8 mt-24 md:mt-32 grid gap-10 md:grid-cols-[1fr_1.1fr] items-center">
        <div>
          <p className="eyebrow">Echt 3D</p>
          <h2 className="heading mt-4 text-[clamp(2rem,4vw,3.4rem)] leading-[1.02]">
            Bekijk elke print <span className="serif">van alle kanten</span>
          </h2>
          <p className="mt-5 text-muted leading-relaxed max-w-md">
            Draai met je vinger of muis aan het model. Op elke productpagina kies je zelf de kleur, en bij de naamproducten zie je je
            eigen naam meteen verschijnen.
          </p>
          <Link href="/product/naam-sleutelhanger" className="btn btn-primary mt-7">Probeer het met jouw naam</Link>
        </div>
        <HeroShowcase items={showcase} />
      </section>

      {/* PROCES */}
      <section className="mx-auto max-w-7xl px-5 md:px-8 mt-24 md:mt-32">
        <p className="eyebrow">Het proces</p>
        <h2 className="heading mt-4 text-[clamp(2rem,4vw,3.4rem)] leading-none max-w-3xl">
          Van rol filament tot <span className="serif">cadeau</span>
        </h2>
        <div className="mt-12 grid gap-x-4 gap-y-8 grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.n}>
              <Img photo={photo(s.key)} label={s.t} className="aspect-square rounded-world" />
              <p className="mt-5 text-sm text-brand font-semibold tabular-nums">{s.n}</p>
              <p className="heading text-lg md:text-xl mt-1">{s.t}</p>
              <p className="text-sm text-muted mt-2 leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* DOEL */}
      <section className="mt-24 md:mt-32 bg-[#141414] text-white">
        <div className="mx-auto max-w-7xl px-5 md:px-8 py-20 md:py-28 grid gap-12 lg:grid-cols-[1.3fr_1fr] items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/60">Het doel van Stenn</p>
            <p className="heading mt-6 text-[clamp(2.2rem,5vw,4.6rem)] leading-[1]">
              Zoveel mogelijk dingen maken waar mensen <span className="serif text-[#f0855f]">blij</span> van worden.
            </p>
          </div>
          <PrinterStatus variant="glass" />
        </div>
      </section>

      {/* VRAGEN + CONTACT */}
      <section className="mx-auto max-w-7xl px-5 md:px-8 mt-20 md:mt-28 grid gap-8 md:grid-cols-[0.85fr_1.15fr]">
        <div>
          <h2 className="heading text-[clamp(2rem,4vw,3.4rem)] leading-none">Heb je een vraag?</h2>
          <p className="mt-4 text-muted max-w-sm">De meest gestelde vragen. Staat jouw vraag er niet bij? Stuur Stenn een bericht.</p>
          <Link href="/contact" className="btn btn-accent mt-6 hidden md:inline-flex">Stuur Stenn een bericht</Link>
        </div>
        <div className="border-t border-line">
          {faq.map((f) => (
            <details key={f.q} className="group border-b border-line">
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
