import Link from "next/link";
import Img from "@/components/Img";
import ProductCard from "@/components/ProductCard";
import PrinterStatus from "@/components/PrinterStatus";
import { getProduct } from "@/lib/catalog";
import { photo } from "@/lib/photos";
import { site } from "@/lib/site";

const featured = ["lijntekening-van-jouw-foto", "flexi-draak", "telefoonhouder", "naam-sleutelhanger"]
  .map((s) => getProduct(s)!)
  .filter(Boolean);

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
  "Eén printer, één maker",
  "Geen voorraad, geen verspilling",
];

export default function Home() {
  const hero = photo("hero");
  return (
    <>
      {/* HERO */}
      <section className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-[#141414] text-white">
        <Img photo={hero} label="Foto van Stenn aan de printer" className="absolute inset-0" imgClassName="slowzoom" eager />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/30" />
        <div className="relative z-10 mx-auto max-w-7xl h-full px-5 md:px-8 flex flex-col justify-end pb-12 md:pb-16">
          <div className="grid gap-10 lg:grid-cols-[1fr_340px] items-end">
            <div>
              <p className="rise text-xs uppercase tracking-[0.2em] text-white/70">StennWorks · 3D-geprint in {site.place}</p>
              <h1 className="rise rise-2 heading mt-5 text-[clamp(2.9rem,8vw,7rem)] leading-[0.92]">
                Gemaakt door Stenn.
                <br />
                <span className="serif text-[1.08em]">Laag voor laag.</span>
              </h1>
              <p className="rise rise-3 mt-6 max-w-xl text-lg text-white/80 leading-relaxed">
                Cadeaus met jouw foto of naam, slimme dingen voor in huis en speelgoed dat echt beweegt. Elk stuk komt uit
                Stenn&apos;s eigen 3D-printer.
              </p>
              <div className="rise rise-4 mt-8 flex flex-wrap gap-3">
                <Link href="#collectie" className="btn btn-light">Bekijk de collectie</Link>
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

      {/* TICKER */}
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
      <section className="mx-auto max-w-7xl px-5 md:px-8 py-24 md:py-32 grid gap-12 lg:grid-cols-[1.25fr_1fr] items-center">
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
        <Img photo={photo("stenn")} label="Stenn in zijn werkplaats" className="aspect-[4/5] rounded-world" />
      </section>

      {/* COLLECTIES */}
      <section id="collectie" className="mx-auto max-w-7xl px-5 md:px-8 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="heading text-[clamp(2rem,4vw,3.4rem)] leading-none">Wat Stenn maakt</h2>
          <p className="text-muted max-w-sm">Drie werelden, één printer. Kies waar je naar op zoek bent.</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            { href: "/collectie/cadeaus-op-maat", t: "Cadeaus op maat", d: "Met jouw foto, naam of tekst", key: "cat-cadeaus" },
            { href: "/collectie/wonen-en-handig", t: "Wonen & handig", d: "Telefoon, badkamer, keuken", key: "cat-wonen" },
            { href: "/kids", t: "Kids", d: "Glitterwereld of Stoere Werkplaats", key: "cat-kids" },
          ].map((c) => (
            <Link key={c.href} href={c.href} className="group relative block rounded-world overflow-hidden">
              <Img photo={photo(c.key)} label={c.t} className="aspect-[3/4]" imgClassName="transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white flex items-end justify-between gap-4">
                <div>
                  <p className="heading text-2xl md:text-3xl">{c.t}</p>
                  <p className="text-sm text-white/75 mt-1">{c.d}</p>
                </div>
                <span className="h-11 w-11 shrink-0 rounded-full bg-white text-[#141414] grid place-items-center transition-transform group-hover:translate-x-1">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* PROCES */}
      <section className="mx-auto max-w-7xl px-5 md:px-8 mt-28 md:mt-36">
        <p className="eyebrow">Het proces</p>
        <h2 className="heading mt-4 text-[clamp(2rem,4vw,3.4rem)] leading-none max-w-3xl">
          Van rol filament tot <span className="serif">cadeau</span>
        </h2>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.n}>
              <Img photo={photo(s.key)} label={s.t} className="aspect-square rounded-world" />
              <p className="mt-5 text-sm text-brand font-semibold tabular-nums">{s.n}</p>
              <p className="heading text-xl mt-1">{s.t}</p>
              <p className="text-sm text-muted mt-2 leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAVORIETEN */}
      <section className="mx-auto max-w-7xl px-5 md:px-8 mt-28 md:mt-36">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="heading text-[clamp(2rem,4vw,3.4rem)] leading-none">Favorieten uit de printer</h2>
          <Link href="/collectie/cadeaus-op-maat" className="font-medium border-b border-ink pb-1 hover:text-brand hover:border-brand">
            Alles bekijken →
          </Link>
        </div>
        <div className="mt-10 grid gap-x-5 gap-y-12 grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} href={`/product/${p.slug}`} />
          ))}
        </div>
      </section>

      {/* DOEL */}
      <section className="mt-28 md:mt-36 bg-[#141414] text-white">
        <div className="mx-auto max-w-7xl px-5 md:px-8 py-24 md:py-32 grid gap-14 lg:grid-cols-[1.3fr_1fr] items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/60">Het doel van Stenn</p>
            <p className="heading mt-6 text-[clamp(2.2rem,5vw,4.6rem)] leading-[1]">
              Zoveel mogelijk dingen maken waar mensen <span className="serif text-[#f0855f]">blij</span> van worden.
            </p>
          </div>
          <PrinterStatus variant="glass" />
        </div>
      </section>

      {/* CONTACT */}
      <section className="mx-auto max-w-7xl px-5 md:px-8 mt-28 md:mt-36">
        <div className="grid gap-8 md:grid-cols-[1fr_auto] items-end border-t border-line pt-12">
          <div>
            <h2 className="heading text-[clamp(2rem,4vw,3.4rem)] leading-none">Heb je een idee?</h2>
            <p className="text-muted mt-4 max-w-lg">
              Iets speciaals laten maken, of een vraag over een product? Stuur Stenn een bericht, hij denkt graag mee.
            </p>
          </div>
          <Link href="/contact" className="btn btn-accent">Stuur Stenn een bericht</Link>
        </div>
      </section>
    </>
  );
}
