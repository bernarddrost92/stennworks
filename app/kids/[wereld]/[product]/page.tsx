import Link from "next/link";
import { notFound } from "next/navigation";
import ProductView from "@/components/ProductView";
import { getProduct, productsIn } from "@/lib/catalog";
import { photo } from "@/lib/photos";
import { worlds } from "@/lib/site";

type W = keyof typeof worlds;

export function generateStaticParams() {
  return (["meisje", "jongen"] as const).flatMap((wereld) =>
    productsIn(wereld).map((p) => ({ wereld, product: p.slug }))
  );
}

export async function generateMetadata({ params }: { params: Promise<{ product: string }> }) {
  const { product } = await params;
  return { title: getProduct(product)?.name ?? "Product" };
}

export default async function KidsProductPage({ params }: { params: Promise<{ wereld: string; product: string }> }) {
  const { wereld, product: slug } = await params;
  const w = worlds[wereld as W];
  const product = getProduct(slug);
  if (!w || !product || !product.categories.includes(wereld as W)) notFound();

  return (
    <div className="mx-auto max-w-7xl px-5 md:px-8 pt-8">
      <nav className="text-sm text-muted mb-8">
        <Link href="/kids" className="hover:text-ink">Kids</Link> <span className="mx-1.5">/</span>
        <Link href={`/kids/${wereld}`} className="hover:text-ink">{w.title}</Link> <span className="mx-1.5">/</span>
        <span className="text-ink">{product.name}</span>
      </nav>
      <ProductView product={product} world={wereld as W} image={photo(`${product.slug}-${wereld}`) ?? photo(product.slug)} />
    </div>
  );
}
