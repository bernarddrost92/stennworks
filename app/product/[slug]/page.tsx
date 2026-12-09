import Link from "next/link";
import { notFound } from "next/navigation";
import ProductView from "@/components/ProductView";
import ProductCard from "@/components/ProductCard";
import { getProduct, products } from "@/lib/catalog";
import { photo } from "@/lib/photos";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: getProduct(slug)?.name ?? "Product" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const main = product.categories.includes("cadeaus") ? "cadeaus" : product.categories[0];
  const related = products.filter((p) => p.slug !== slug && p.categories.includes(main)).slice(0, 4);
  const crumb =
    main === "cadeaus"
      ? { href: "/collectie/cadeaus-op-maat", label: "Cadeaus op maat" }
      : main === "wonen"
        ? { href: "/collectie/wonen-en-handig", label: "Wonen & handig" }
        : { href: "/kids", label: "Kids" };

  return (
    <div className="mx-auto max-w-7xl px-5 md:px-8 pt-8">
      <nav className="text-sm text-muted mb-8">
        <Link href="/" className="hover:text-ink">Home</Link> <span className="mx-1.5">/</span>
        <Link href={crumb.href} className="hover:text-ink">{crumb.label}</Link> <span className="mx-1.5">/</span>
        <span className="text-ink">{product.name}</span>
      </nav>
      <ProductView product={product} world="standaard" image={photo(product.slug)} />
      {related.length > 0 && (
        <section className="mt-28">
          <h2 className="heading text-[clamp(1.8rem,3vw,2.6rem)]">Ook mooi</h2>
          <div className="mt-8 grid gap-x-5 gap-y-12 grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} href={`/product/${p.slug}`} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
