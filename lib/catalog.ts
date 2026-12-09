// Productcatalogus van het voorbeeld.
// Later vervangen we deze lijst door Shopify (zelfde velden), de rest van de site blijft gelijk.

export type Category = "cadeaus" | "wonen" | "meisje" | "jongen";

export type ArtKind =
  | "lineart" | "keychain" | "nameplate" | "bookmark" | "ornament" | "snowflake"
  | "phone" | "phonemini" | "organizer" | "clip" | "toothbrush"
  | "dragon" | "dragonmini" | "cube" | "snake";

export type Option = { name: string; values: { label: string; extra: number }[] };

export type Product = {
  slug: string;
  name: string;
  short: string;
  description: string;
  price: number;
  categories: Category[];
  art: ArtKind;
  badge?: string;
  options?: Option[];
  colors?: boolean;
  personalize?: { text?: { label: string; max: number }; photo?: boolean };
  printTime: string;
  details: string[];
};

export const products: Product[] = [
  {
    slug: "lijntekening-van-jouw-foto",
    name: "Lijntekening van jouw foto",
    short: "Jouw lievelingsfoto als lijntekening op een voetje",
    description:
      "Stuur een foto van jullie gezin, je opa en oma of je huisdier. Wij maken er een lijntekening van, en Stenn print hem in zwart met een voetje waar jouw tekst op staat. Een cadeau dat je nergens anders koopt.",
    price: 29.95,
    categories: ["cadeaus"],
    art: "lineart",
    badge: "Populair cadeau",
    options: [{ name: "Aantal personen", values: [{ label: "1–3", extra: 0 }, { label: "4–6", extra: 10 }] }],
    personalize: { photo: true, text: { label: "Tekst op het voetje", max: 20 } },
    printTime: "± 3 uur",
    details: [
      "Zwarte lijntekening, 3D-geprint in PLA",
      "Voetje met jouw tekst, bijvoorbeeld ‘Liefste oma’",
      "Ongeveer 15 × 12 cm",
      "Je krijgt eerst een digitale proef om goed te keuren",
    ],
  },
  {
    slug: "naam-sleutelhanger",
    name: "Naam-sleutelhanger",
    short: "Jouw naam aan je tas of sleutels",
    description: "Een stevige sleutelhanger met een naam naar keuze. Leuk voor aan de schooltas, als traktatie of als klein cadeautje.",
    price: 2.5,
    categories: ["cadeaus", "meisje", "jongen"],
    art: "keychain",
    colors: true,
    personalize: { text: { label: "Naam", max: 10 } },
    printTime: "± 20 minuten",
    details: ["Met metalen sleutelring", "Ongeveer 6 cm breed", "Naam tot 10 letters"],
  },
  {
    slug: "naambordje-kinderkamer",
    name: "Naambordje voor de kinderkamer",
    short: "Een vrolijk bordje voor op de deur",
    description: "Een naambordje met sterretjes voor op de kamerdeur. Kies een kleur en vul de naam in, Stenn doet de rest.",
    price: 12.5,
    categories: ["cadeaus", "meisje", "jongen"],
    art: "nameplate",
    colors: true,
    options: [{ name: "Formaat", values: [{ label: "Klein (15 cm)", extra: 0 }, { label: "Groot (25 cm)", extra: 5 }] }],
    personalize: { text: { label: "Naam", max: 12 } },
    printTime: "± 2 uur",
    details: ["Met plakstrip of schroefgaatjes", "Naam tot 12 letters"],
  },
  {
    slug: "bladwijzer-met-naam",
    name: "Bladwijzer met naam",
    short: "Nooit meer je bladzijde kwijt",
    description: "Een dunne, sterke bladwijzer met een uitgesneden hartje en jouw naam. Leuk voor lezers van elke leeftijd.",
    price: 3,
    categories: ["cadeaus", "meisje"],
    art: "bookmark",
    colors: true,
    personalize: { text: { label: "Naam", max: 12 } },
    printTime: "± 25 minuten",
    details: ["Ongeveer 18 cm lang", "Licht en buigzaam"],
  },
  {
    slug: "kerstbal-met-naam",
    name: "Kerstbal met naam",
    short: "Voor in de boom, met een naam erop",
    description: "Een lichte kerstbal met golfpatroon en een naam naar keuze. Mooi als cadeautje of als eigen bal voor iedereen in de familie.",
    price: 4,
    categories: ["cadeaus"],
    art: "ornament",
    badge: "Kerst",
    colors: true,
    personalize: { text: { label: "Naam", max: 10 } },
    printTime: "± 1 uur",
    details: ["Ongeveer 7 cm", "Met lusje om op te hangen"],
  },
  {
    slug: "sneeuwvlok-hanger",
    name: "Sneeuwvlok-hanger",
    short: "Een kleine sneeuwvlok voor in de boom",
    description: "Een sierlijke sneeuwvlok die maar een paar minuten printen kost. Leuk om er meerdere te nemen.",
    price: 1.5,
    categories: ["cadeaus", "meisje"],
    art: "snowflake",
    badge: "Kerst",
    colors: true,
    printTime: "± 10 minuten",
    details: ["Ongeveer 6 cm", "Superlicht"],
  },
  {
    slug: "telefoonhouder",
    name: "Telefoonhouder",
    short: "Je telefoon netjes rechtop op je bureau",
    description: "Een strakke houder die je telefoon rechtop of dwars vasthoudt. Handig voor videobellen, recepten of filmpjes kijken.",
    price: 5,
    categories: ["wonen"],
    art: "phone",
    colors: true,
    printTime: "± 35 minuten",
    details: ["Past bij bijna elke telefoon, ook met hoesje", "Stevig en stabiel"],
  },
  {
    slug: "telefoonstandaard-zakformaat",
    name: "Telefoonstandaard zakformaat",
    short: "Een klein standaardje dat in je broekzak past",
    description: "Klapt open en houdt je telefoon vast in de trein, op tafel of op vakantie.",
    price: 3,
    categories: ["wonen"],
    art: "phonemini",
    colors: true,
    printTime: "± 30 minuten",
    details: ["5,5 × 3 cm", "Werkt staand en liggend"],
  },
  {
    slug: "wattenschijfjes-organizer",
    name: "Organizer voor wattenschijfjes",
    short: "Wattenschijfjes en wattenstaafjes netjes bij elkaar",
    description: "Een mooie geribbelde houder met twee vakken voor op je badkamerkastje of make-uptafel.",
    price: 9,
    categories: ["wonen"],
    art: "organizer",
    colors: true,
    printTime: "± 2,5 uur",
    details: ["Twee vakken", "Strak geribbeld design"],
  },
  {
    slug: "zakclips-set",
    name: "Zakclips, set van 4",
    short: "Chips, koffie en brood blijven vers",
    description: "Vier sterke clips die zakken goed dichthouden. Klein cadeau, groot gemak.",
    price: 5,
    categories: ["wonen"],
    art: "clip",
    colors: true,
    printTime: "± 1,5 uur",
    details: ["Set van 4", "Print in één stuk, met scharnier"],
  },
  {
    slug: "tandenborstelhouder",
    name: "Tandenborstelhouder",
    short: "Voor tandenborstels en tandpasta",
    description: "Een houder met aparte vakjes en afvoer, zodat alles netjes en droog blijft.",
    price: 12,
    categories: ["wonen"],
    art: "toothbrush",
    colors: true,
    printTime: "± 5,5 uur",
    details: ["Vakjes voor borstels en tandpasta", "Met afvoer onderin"],
  },
  {
    slug: "flexi-draak",
    name: "Flexi-draak",
    short: "Een draak die echt kan bewegen",
    description: "Deze draak komt in één stuk van de printer en kan meteen bewegen. Elke schub en elk gewricht beweegt mee.",
    price: 8,
    categories: ["jongen", "meisje"],
    art: "dragon",
    badge: "Favoriet van Stenn",
    colors: true,
    printTime: "± 3,5 uur",
    details: ["Beweegt zonder in elkaar zetten", "Ongeveer 20 cm"],
  },
  {
    slug: "mini-flexi-draakje",
    name: "Mini flexi-draakje",
    short: "Een klein draakje voor aan je tas",
    description: "Het kleine broertje van de flexi-draak, met een ringetje zodat hij overal mee naartoe kan.",
    price: 3,
    categories: ["jongen", "meisje"],
    art: "dragonmini",
    colors: true,
    printTime: "± 30 minuten",
    details: ["Met sleutelring", "Ongeveer 7 cm"],
  },
  {
    slug: "infinity-kubus",
    name: "Infinity-kubus",
    short: "Blijven vouwen, eindeloos",
    description: "Een fidget die je steeds opnieuw kunt omvouwen. Lekker voor onrustige handen, op school of thuis.",
    price: 4,
    categories: ["jongen", "meisje"],
    art: "cube",
    colors: true,
    printTime: "± 1 uur",
    details: ["Print in één stuk", "Past in je broekzak"],
  },
  {
    slug: "flexi-slang",
    name: "Flexi-slang",
    short: "Een slang die kronkelt als een echte",
    description: "Een slang van 23 cm met tientallen bewegende delen. Stoer om mee te spelen of neer te zetten.",
    price: 5,
    categories: ["jongen"],
    art: "snake",
    colors: true,
    printTime: "± 1,5 uur",
    details: ["Ongeveer 23 cm lang", "Beweegt meteen"],
  },
];

export const collections = {
  "cadeaus-op-maat": {
    category: "cadeaus" as Category,
    title: "Cadeaus op maat",
    intro: "Met jouw foto, jouw naam of jouw tekst. Persoonlijke cadeaus die Stenn speciaal voor jou print.",
  },
  "wonen-en-handig": {
    category: "wonen" as Category,
    title: "Wonen & handig",
    intro: "Slimme dingen voor in huis: voor je telefoon, je badkamer en je keuken. Mooi en handig tegelijk.",
  },
};

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function productsIn(category: Category) {
  return products.filter((p) => p.categories.includes(category));
}
