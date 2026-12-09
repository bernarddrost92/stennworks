// Alle algemene instellingen op één plek. Naam of printer-status aanpassen? Dat doe je hier.
export const site = {
  name: "StennWorks",
  tagline: "Laagje voor laagje gemaakt door Stenn",
  place: "Heerde",
  maker: "Stenn",
  // Printer-status: hoeveel bestellingen Stenn deze week aankan.
  printer: {
    open: true,
    capacity: 10,
    booked: 7,
    reopenNote: "Elke maandag gaat de printer weer open voor nieuwe bestellingen.",
  },
};

export type World = "standaard" | "glitter" | "power";

export const worlds = {
  glitter: {
    title: "Glitter Lab",
    welcome: "Welkom in het Glitter Lab",
    tagline: "Glitter, pastel & klikkers",
    intro: "Alles wat glinstert en fonkelt: roze glitter, lila, parelmoer en mint. Klikkers, flexi's en cadeautjes met je naam.",
    other: "power" as const,
    otherLabel: "Naar het Power Lab",
    colors: ["Roze glitter", "Lila", "Parelmoer wit", "Mint"],
  },
  power: {
    title: "Power Lab",
    welcome: "Welkom in het Power Lab",
    tagline: "Fel, stoer & in beweging",
    intro: "Felle kleuren en dingen die bewegen: draken, spinners, tandwielen en raketten. Hier print Stenn alles wat tof is.",
    other: "glitter" as const,
    otherLabel: "Naar het Glitter Lab",
    colors: ["Zwart-oranje", "Blauw", "Groen", "Rood"],
  },
};

export const defaultColors = ["Salie", "Zand", "Oudroze", "Wit", "Zwart"];

// Kleuren van het filament. hex = hoofdkleur, accent = kleur van naam of details.
export const colorDefs: Record<string, { hex: string; accent: string; glitter?: boolean }> = {
  Salie: { hex: "#9fb39c", accent: "#f4f1ea" },
  Zand: { hex: "#dcc9a7", accent: "#3b3226" },
  Oudroze: { hex: "#d9a7a1", accent: "#fff6f2" },
  Wit: { hex: "#efece6", accent: "#1d1d1d" },
  Zwart: { hex: "#2a2a2a", accent: "#f2f2f2" },
  Terracotta: { hex: "#c9694c", accent: "#fff3ea" },
  "Roze glitter": { hex: "#f27bb0", accent: "#ffffff", glitter: true },
  Lila: { hex: "#b9a2ec", accent: "#ffffff", glitter: true },
  "Parelmoer wit": { hex: "#f6eef2", accent: "#f27bb0", glitter: true },
  Mint: { hex: "#95dfc5", accent: "#ffffff", glitter: true },
  "Zwart-oranje": { hex: "#24282e", accent: "#ff7a1a" },
  Blauw: { hex: "#2f6be6", accent: "#f2f4f7" },
  Groen: { hex: "#3ba85b", accent: "#14181f" },
  Rood: { hex: "#e2412f", accent: "#14181f" },
};

export function paletteFor(world: World) {
  return world === "standaard" ? defaultColors : worlds[world].colors;
}

export function lookFor(color: string, world: World) {
  const d = colorDefs[color] ?? colorDefs.Salie;
  return {
    main: d.hex,
    accent: d.accent,
    glitter: d.glitter,
    palette: paletteFor(world).map((c) => colorDefs[c]?.hex ?? d.hex),
  };
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(value);
}
