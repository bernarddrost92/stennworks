import { Suspense } from "react";
import ContactForm from "@/components/ContactForm";

export const metadata = { title: "Bericht aan Stenn" };

export default function Contact() {
  return (
    <div className="mx-auto max-w-3xl px-5 pt-12">
      <p className="eyebrow">Contact</p>
      <h1 className="heading text-4xl md:text-5xl mt-3">Stuur Stenn een bericht</h1>
      <p className="mt-4 text-muted leading-relaxed">
        Wil je iets bestellen, iets speciaals laten maken of heb je een vraag? Laat een bericht achter. Stenn en zijn familie
        lezen alles en reageren zo snel mogelijk.
      </p>
      <div className="mt-10">
        <Suspense>
          <ContactForm />
        </Suspense>
      </div>
    </div>
  );
}
