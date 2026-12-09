import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { collections, productsIn } from "@/lib/catalog";

type Slug = keyof typeof collections;

export function generateStaticParams() {
  return Object.keys(collections).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = collections[slug as Slug];
  return { title: c?.title ?? "Collectie" };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = collections[slug as Slug];
  if (!c) notFound();
  const items = productsIn(c.category);

  return (
    <div className="mx-auto max-w-7xl px-5 md:px-8 pt-16">
      <div className="grid gap-6 md:grid-cols-[1fr_auto] items-end border-b border-line pb-10">
        <div>
          <p className="eyebrow">Collectie · {items.length} producten</p>
          <h1 className="heading mt-4 text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">{c.title}</h1>
        </div>
        <p className="text-muted max-w-sm leading-relaxed">{c.intro}</p>
      </div>
      <div className="mt-10 grid gap-x-4 gap-y-10 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={p.slug} product={p} href={`/product/${p.slug}`} />
        ))}
      </div>
    </div>
  );
}
