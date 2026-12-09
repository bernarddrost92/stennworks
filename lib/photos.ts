import fs from "node:fs";
import path from "node:path";

// Foto's van de site.
// Eigen foto's (AI-foto's of echte foto's van Stenn) zet je in /public/fotos/ met de naam uit de lijst hieronder,
// bijvoorbeeld /public/fotos/hero.jpg of /public/fotos/flexi-draak.jpg. Die gaan dan automatisch voor de stockfoto.

export type Photo = { src: string; alt: string; stock?: boolean };

const u = (id: string, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

// Sfeerfoto's (Unsplash, vrij te gebruiken). Tijdelijk tot de eigen foto's er zijn.
const stock: Record<string, Photo> = {
  hero: { src: u("photo-1758387933125-5ac945b4e2cd", 2000), alt: "Een 3D-printer aan het werk, close-up", stock: true },
  stenn: { src: u("photo-1760446410459-65325b72ef59"), alt: "Bureau met een 3D-printer, filament en geprinte objecten", stock: true },
  printen: { src: u("photo-1758387836566-6a342434f5b4"), alt: "Een 3D-printer print een rood object", stock: true },
  filament: { src: u("photo-1739169169463-450148af26ce"), alt: "Een rol oranje filament op de printer", stock: true },
  detail: { src: u("photo-1760894942780-2b4b82a42ac3"), alt: "Printkop die een object laag voor laag opbouwt", stock: true },
  werkplaats: { src: u("photo-1758435170505-e9b2772348c1"), alt: "3D-printer op een werkbank", stock: true },
  "cat-cadeaus": { src: u("photo-1767498051841-835457ea0613", 1200), alt: "Een 3D-geprint object", stock: true },
  "cat-wonen": { src: u("photo-1786396965325-84479e1fea48", 1200), alt: "Close-up van een wit 3D-geprint onderdeel", stock: true },
  "cat-kids": { src: u("photo-1779792495476-d59e4f9a1c12", 1200), alt: "Drie geprinte flexi-figuurtjes", stock: true },
  // Producten waarvan al een echte foto van een 3D-print bestaat
  "flexi-draak": { src: u("photo-1610081574260-e61e93e6e1aa", 1200), alt: "Een groene draak, 3D-geprint", stock: true },
  "mini-flexi-draakje": { src: u("photo-1779792495476-d59e4f9a1c12", 1200), alt: "Geprinte flexi-figuurtjes", stock: true },
};

const exts = [".jpg", ".jpeg", ".png", ".webp"];

export function photo(key: string, alt?: string): Photo | null {
  const dir = path.join(process.cwd(), "public", "fotos");
  for (const ext of exts) {
    if (fs.existsSync(path.join(dir, key + ext))) {
      return { src: `/fotos/${key}${ext}`, alt: alt ?? stock[key]?.alt ?? key };
    }
  }
  return stock[key] ?? null;
}
