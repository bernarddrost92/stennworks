import Img from "@/components/Img";
import WorldLink from "@/components/WorldLink";
import { photo } from "@/lib/photos";

export const metadata = { title: "Kids – kies je wereld" };

export default function KidsPortal() {
  const worldsList = [
    {
      href: "/kids/meisje",
      target: "meisje" as const,
      kicker: "Voor meiden",
      title: "Glitterwereld",
      text: "Roze, glitter en alles wat schittert.",
      cta: "Stap in de Glitterwereld",
      key: "kids-meisje",
      tint: "bg-[#d6467f]/55 mix-blend-multiply",
      font: { fontFamily: "'Fredoka Variable', sans-serif" },
    },
    {
      href: "/kids/jongen",
      target: "jongen" as const,
      kicker: "Voor jongens",
      title: "Stoere Werkplaats",
      text: "Draken, kubussen en dingen die bewegen.",
      cta: "Naar de Werkplaats",
      key: "kids-jongen",
      tint: "bg-[#0d1117]/60",
      font: { fontFamily: "'Space Grotesk Variable', sans-serif", textTransform: "uppercase" as const },
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 md:px-8 pt-16">
      <div className="grid gap-6 md:grid-cols-[1fr_auto] items-end border-b border-line pb-10">
        <div>
          <p className="eyebrow">Kids</p>
          <h1 className="heading mt-4 text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">
            In welke wereld <span className="serif">stap jij?</span>
          </h1>
        </div>
        <p className="text-muted max-w-sm leading-relaxed">
          Kies een wereld en de hele winkel verandert mee. Wisselen kan altijd: alles wat je mooi vindt, mag.
        </p>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {worldsList.map((w) => (
          <WorldLink key={w.href} href={w.href} target={w.target} className="group relative block rounded-world overflow-hidden text-white">
            <Img
              photo={photo(w.key) ?? photo(w.target === "meisje" ? "detail" : "printen")}
              label={w.title}
              className="aspect-[4/5] md:aspect-[5/6]"
              imgClassName="transition-transform duration-700 group-hover:scale-105"
            />
            <div className={`absolute inset-0 ${w.tint}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute inset-0 p-7 md:p-10 flex flex-col justify-between">
              <p className="text-xs uppercase tracking-[0.2em] text-white/80">{w.kicker}</p>
              <div>
                <p className="text-[clamp(2.4rem,5vw,4.2rem)] leading-[0.95] font-bold" style={w.font}>{w.title}</p>
                <p className="mt-3 text-white/85">{w.text}</p>
                <span className="mt-6 inline-flex items-center gap-2 rounded-pill bg-white text-[#141414] px-5 py-3 text-sm font-semibold transition-transform group-hover:translate-x-1">
                  {w.cta} →
                </span>
              </div>
            </div>
          </WorldLink>
        ))}
      </div>
    </div>
  );
}
