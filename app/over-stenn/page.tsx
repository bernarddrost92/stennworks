import Link from "next/link";
import Img from "@/components/Img";
import PrinterStatus from "@/components/PrinterStatus";
import { photo } from "@/lib/photos";
import { site } from "@/lib/site";

export const metadata = { title: "Over Stenn" };

export default function About() {
  return (
    <div className="mx-auto max-w-7xl px-5 md:px-8 pt-16">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] items-start">
        <div>
          <p className="eyebrow">Over Stenn</p>
          <h1 className="heading mt-4 text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">
            Eén printer, <span className="serif">heel veel ideeën</span>
          </h1>
          <div className="mt-8 space-y-5 text-lg text-muted leading-relaxed max-w-xl">
            <p>
              Stenn woont in {site.place} en kreeg een 3D-printer. Al snel stond hij er elke dag naast om te kijken hoe zijn
              eerste draak laag voor laag uit de printer kwam. Toen wist hij het: hier wil hij dingen mee maken voor anderen.
            </p>
            <p>
              Zo begon StennWorks. Stenn kiest de ontwerpen, stelt de kleuren in, haalt de prints van de plaat en controleert of
              alles goed is. Zijn familie helpt met de website, het inpakken en het versturen.
            </p>
            <p className="text-ink">Het doel van Stenn: zoveel mogelijk dingen maken waar mensen blij van worden.</p>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/#collectie" className="btn btn-primary">Bekijk wat Stenn maakt</Link>
            <Link href="/contact" className="btn btn-ghost">Stuur een bericht</Link>
          </div>
        </div>
        <Img photo={photo("stenn")} label="Stenn aan het werk" className="aspect-[4/5] rounded-world" />
      </div>

      <section className="mt-28 grid gap-10 md:grid-cols-3 border-t border-line pt-12">
        {[
          { n: "01", t: "Echt gemaakt door Stenn", d: "Geen fabriek en geen voorraad. Elk stuk komt uit Stenn's eigen printer." },
          { n: "02", t: "Eerlijk over de tijd", d: "Stenn gaat naar school. Daarom neemt hij per week een vast aantal bestellingen aan." },
          { n: "03", t: "Samen met de familie", d: "Ooms, tantes, opa's en oma's helpen mee met ideeën, inpakken en versturen." },
        ].map((b) => (
          <div key={b.t}>
            <p className="text-sm text-brand font-semibold">{b.n}</p>
            <p className="heading text-2xl mt-2">{b.t}</p>
            <p className="text-muted mt-3 leading-relaxed">{b.d}</p>
          </div>
        ))}
      </section>

      <section className="mt-20">
        <PrinterStatus />
      </section>
    </div>
  );
}
