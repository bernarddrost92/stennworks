import Link from "next/link";
import Img from "./Img";
import ModelImage from "./ModelImage";
import type { Product } from "@/lib/catalog";
import { photo } from "@/lib/photos";
import { formatPrice, lookFor, type World } from "@/lib/site";

export default function ProductCard({
  product,
  href,
  world = "standaard",
  color,
}: {
  product: Product;
  href: string;
  world?: World;
  color?: string;
}) {
  const from = product.options?.some((o) => o.values.some((v) => v.extra > 0));
  const own = photo(product.slug);
  const kleur = color ?? product.look ?? "Salie";
  const link = color ? `${href}?kleur=${encodeURIComponent(color)}` : href;
  return (
    <Link href={link} className="group block">
      <div className="relative rounded-world overflow-hidden">
        {own && !own.stock ? (
          <Img photo={own} label={product.name} className="aspect-[4/5]" imgClassName="transition-transform duration-700 group-hover:scale-[1.04]" />
        ) : (
          <ModelImage
            kind={product.model}
            look={lookFor(kleur, world)}
            alt={`${product.name} in ${kleur.toLowerCase()}`}
            className="aspect-[4/5]"
            imgClassName="transition-transform duration-700 group-hover:scale-[1.04]"
          />
        )}
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-pill bg-surface/95 text-ink text-[0.68rem] font-semibold px-2.5 py-1">
            {product.badge}
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-4">
        <p className="font-medium leading-snug">{product.name}</p>
        <p className="text-sm whitespace-nowrap text-muted">
          {from && "vanaf "}
          <span className="text-ink font-medium">{formatPrice(product.price)}</span>
        </p>
      </div>
      <p className="text-sm text-muted mt-1 line-clamp-2">{product.short}</p>
    </Link>
  );
}
