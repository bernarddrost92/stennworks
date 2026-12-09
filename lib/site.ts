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

export type World = "standaard" | "meisje" | "jongen";

export const worlds = {
  meisje: {
    title: "Glitterwereld",
    welcome: "Welkom in de Glitterwereld",
    intro: "Roze, glitter en alles wat schittert. Hier vind je de liefste prints van Stenn.",
    other: "jongen" as const,
    otherLabel: "Naar de Stoere Werkplaats",
    colors: ["Roze glitter", "Lila", "Parelmoer wit", "Mint"],
  },
  jongen: {
    title: "Stoere Werkplaats",
    welcome: "Welkom in de Stoere Werkplaats",
    intro: "Draken, kubussen en stoere dingen die bewegen. Hier print Stenn alles wat tof is.",
    other: "meisje" as const,
    otherLabel: "Naar de Glitterwereld",
    colors: ["Zwart-oranje", "Blauw", "Groen", "Rood"],
  },
};

export const defaultColors = ["Wit", "Zwart", "Salie", "Zand", "Oudroze"];

export function formatPrice(value: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(value);
}
