"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Img from "./Img";
import ModelViewer from "./ModelViewer";
import PrinterStatus from "./PrinterStatus";
import type { Product } from "@/lib/catalog";
import type { Photo } from "@/lib/photos";
import { formatPrice, lookFor, paletteFor, type World } from "@/lib/site";

export default function ProductView({ product, world, image }: { product: Product; world: World; image: Photo | null }) {
  const colors = world === "standaard" && product.look && !paletteFor(world).includes(product.look)
    ? [product.look, ...paletteFor(world)]
    : paletteFor(world);
  const [choices, setChoices] = useState<Record<string, number>>(() =>
    Object.fromEntries((product.options ?? []).map((o) => [o.name, 0]))
  );
  const [color, setColor] = useState(world === "standaard" ? product.look ?? colors[0] : colors[0]);
  const [view, setView] = useState<"3d" | "foto">("3d");
  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get("kleur");
    if (k && colors.includes(k)) setColor(k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const look = useMemo(() => lookFor(color, world), [color, world]);
  const [text, setText] = useState("");
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [open, setOpen] = useState<string | null>("over");

  const unit = useMemo(
    () => product.price + (product.options ?? []).reduce((sum, o) => sum + o.values[choices[o.name] ?? 0].extra, 0),
    [product, choices]
  );

  const orderHref = useMemo(() => {
    const parts = [
      product.name,
      ...(product.options ?? []).map((o) => `${o.name}: ${o.values[choices[o.name] ?? 0].label}`),
      product.colors ? `Kleur: ${color}` : null,
      text ? `${product.personalize?.text?.label}: ${text}` : null,
      `Aantal: ${qty}`,
      `Prijs: ${formatPrice(unit * qty)}`,
    ].filter(Boolean);
    return `/contact?bestelling=${encodeURIComponent(parts.join(" · "))}`;
  }, [product, choices, color, text, qty, unit]);

  const pill = (active: boolean) =>
    `rounded-pill px-4 py-2.5 text-sm border transition-colors ${
      active ? "bg-ink text-bg border-ink" : "border-line hover:border-ink"
    }`;

  const sections = [
    { id: "over", title: "Over dit product", body: <ul className="space-y-1.5">{product.details.map((d) => <li key={d}>— {d}</li>)}</ul> },
    { id: "maken", title: "Maken & levertijd", body: <p>Stenn print elk product pas als jij het bestelt. Printtijd: {product.printTime}. Meestal ligt je bestelling binnen een week bij je op de mat.</p> },
    { id: "verzenden", title: "Verzenden & ophalen", body: <p>Verzenden kan door heel Nederland. Woon je in de buurt van Heerde? Dan kun je het ook ophalen. Gepersonaliseerde producten kunnen niet retour, tenzij er iets mis mee is.</p> },
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16 items-start">
      <div className="lg:sticky lg:top-24">
        <div className="relative rounded-world overflow-hidden">
          {image && !image.stock && view === "foto" ? (
            <Img photo={image} label={product.name} className="aspect-[4/5]" eager />
          ) : (
            <ModelViewer kind={product.model} look={look} text={text} className="aspect-[4/5]" />
          )}
          <span className="absolute left-3 top-3 rounded-pill bg-surface/90 backdrop-blur px-3 py-1 text-[0.68rem] font-medium">
            {product.personalize?.text ? `3D-voorbeeld · typ je ${product.personalize.text.label === "Naam" ? "naam" : "tekst"} en kijk mee` : "3D-voorbeeld van de print"}
          </span>
        </div>
        {image && !image.stock && (
          <div className="mt-3 flex gap-2">
            {(["3d", "foto"] as const).map((v) => (
              <button key={v} type="button" onClick={() => setView(v)} className={pill(view === v)}>
                {v === "3d" ? "3D-model" : "Foto"}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="lg:pt-4">
        {product.badge && <p className="eyebrow mb-4">{product.badge}</p>}
        <h1 className="heading text-[clamp(2rem,3.6vw,3rem)] leading-[1.02]">{product.name}</h1>
        <p className="mt-4 text-2xl">{formatPrice(unit)}</p>
        <p className="mt-6 text-muted leading-relaxed max-w-lg">{product.description}</p>

        <div className="mt-10 space-y-7">
          {(product.options ?? []).map((o) => (
            <fieldset key={o.name}>
              <legend className="eyebrow mb-3">{o.name}</legend>
              <div className="flex flex-wrap gap-2">
                {o.values.map((v, i) => (
                  <button key={v.label} type="button" onClick={() => setChoices((c) => ({ ...c, [o.name]: i }))} className={pill(choices[o.name] === i)}>
                    {v.label}
                    {v.extra > 0 && <span className="opacity-70"> +{formatPrice(v.extra)}</span>}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}

          {product.colors && (
            <fieldset>
              <legend className="eyebrow mb-3">Kleur · <span className="normal-case tracking-normal text-ink">{color}</span></legend>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button key={c} type="button" onClick={() => setColor(c)} className={pill(color === c)}>
                    {c}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {product.personalize?.photo && (
            <div>
              <p className="eyebrow mb-3">Jouw foto</p>
              <label className="flex items-center gap-4 rounded-world border border-dashed border-line bg-surface p-5 cursor-pointer hover:border-ink transition-colors">
                <span className="h-11 w-11 shrink-0 rounded-full bg-soft grid place-items-center">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span>
                  <span className="block text-sm font-medium">{photoName ?? "Kies een foto"}</span>
                  <span className="block text-xs text-muted mt-0.5">Je krijgt eerst een digitale proef om goed te keuren</span>
                </span>
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => setPhotoName(e.target.files?.[0]?.name ?? null)} />
              </label>
            </div>
          )}

          {product.personalize?.text && (
            <div>
              <label htmlFor="ptext" className="eyebrow mb-3 flex justify-between">
                <span>{product.personalize.text.label}</span>
                <span className="tabular-nums">{text.length}/{product.personalize.text.max}</span>
              </label>
              <input
                id="ptext"
                value={text}
                maxLength={product.personalize.text.max}
                onChange={(e) => setText(e.target.value)}
                placeholder={product.personalize.text.label === "Naam" ? "Bijvoorbeeld: Noor" : "Bijvoorbeeld: Liefste oma"}
                className="w-full rounded-world border border-line bg-surface px-4 py-3.5 outline-none focus:border-ink"
              />
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <div className="flex items-center rounded-pill border border-line bg-surface">
              <button type="button" className="px-4 py-3" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Minder">−</button>
              <span className="w-6 text-center font-medium tabular-nums">{qty}</span>
              <button type="button" className="px-4 py-3" onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="Meer">+</button>
            </div>
            <Link href={orderHref} className="btn btn-primary flex-1">
              Bestel bij Stenn · {formatPrice(unit * qty)}
            </Link>
          </div>
          <p className="text-xs text-muted -mt-3">In dit voorbeeld bestel je via een bericht. Straks betaal je hier direct met iDEAL.</p>

          <PrinterStatus variant="compact" />

          <div className="border-t border-line">
            {sections.map((s) => (
              <div key={s.id} className="border-b border-line">
                <button
                  type="button"
                  className="w-full flex justify-between items-center py-5 font-medium text-left"
                  onClick={() => setOpen((o) => (o === s.id ? null : s.id))}
                  aria-expanded={open === s.id}
                >
                  {s.title}
                  <span className="text-xl leading-none">{open === s.id ? "−" : "+"}</span>
                </button>
                {open === s.id && <div className="pb-6 text-sm text-muted leading-relaxed">{s.body}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
