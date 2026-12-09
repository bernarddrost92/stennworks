import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import WorldLink from "@/components/WorldLink";
import { kidsProducts } from "@/lib/catalog";
import { worlds } from "@/lib/site";

type W = keyof typeof worlds;

export function generateStaticParams() {
  return [{ wereld: "meisje" }, { wereld: "jongen" }];
}

export async function generateMetadata({ params }: { params: Promise<{ wereld: string }> }) {
  const { wereld } = await params;
  return { title: worlds[wereld as W]?.title ?? "Kids" };
}

export default async function WorldPage({ params }: { params: Promise<{ wereld: string }> }) {
  const { wereld } = await params;
  const w = worlds[wereld as W];
  if (!w) notFound();
  const items = kidsProducts(wereld as W);

  return (
    <div className="mx-auto max-w-7xl px-5 md:px-8 pt-16">
      <div className="grid gap-6 md:grid-cols-[1fr_auto] items-end border-b border-line pb-10">
        <div>
          <p className="eyebrow">Kids · {items.length} producten</p>
          <h1 className="heading mt-4 text-[clamp(2.6rem,6vw,5.2rem)] leading-[0.95]">{w.title}</h1>
          <p className="mt-5 text-muted max-w-xl leading-relaxed">{w.intro}</p>
        </div>
        <WorldLink
          href={`/kids/${w.other}`}
          target={w.other}
          className="inline-flex items-center gap-2 rounded-pill border border-line px-5 py-3 text-sm hover:border-ink w-fit"
        >
          ↔ {w.otherLabel}
        </WorldLink>
      </div>

      <div className="mt-10 grid gap-x-4 gap-y-10 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {items.map((p, i) => (
          <ProductCard key={p.slug} product={p} world={wereld as W} color={w.colors[i % w.colors.length]} href={`/kids/${wereld}/${p.slug}`} />
        ))}
      </div>
    </div>
  );
}
