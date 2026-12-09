"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

export default function ContactForm() {
  const params = useSearchParams();
  const order = params.get("bestelling");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (sent) {
    return (
      <div className="rounded-world border border-line bg-surface p-8 text-center">
        <p className="text-4xl">🎉</p>
        <p className="heading text-2xl mt-3">Bedankt voor je bericht!</p>
        <p className="mt-2 text-muted">
          Stenn en zijn familie reageren zo snel mogelijk. (Dit is een voorbeeld: het formulier wordt nog gekoppeld.)
        </p>
      </div>
    );
  }

  return (
    <form
      className="rounded-world border border-line bg-surface p-6 md:p-8 space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        if (!data.get("naam") || !data.get("email") || !data.get("bericht")) {
          setError("Vul je naam, e-mailadres en bericht in.");
          return;
        }
        setError(null);
        setSent(true);
      }}
    >
      {order && (
        <div className="rounded-world bg-soft p-4 text-sm">
          <p className="font-semibold mb-1">Je bestelling</p>
          <p className="text-muted">{order}</p>
          <input type="hidden" name="bestelling" value={order} />
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Je naam" name="naam" placeholder="Bijvoorbeeld: Tante Marije" />
        <Field label="Je e-mailadres" name="email" type="email" placeholder="naam@voorbeeld.nl" />
      </div>
      <div>
        <label htmlFor="bericht" className="block text-sm font-semibold mb-2">Je bericht</label>
        <textarea
          id="bericht"
          name="bericht"
          rows={5}
          defaultValue={order ? "Hoi Stenn, ik wil graag deze bestelling plaatsen." : ""}
          placeholder="Wat wil je laten maken? Stenn denkt graag mee."
          className="w-full rounded-world border-[1.5px] border-line bg-bg px-4 py-3 outline-none focus:border-brand"
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" className="btn btn-primary w-full sm:w-auto">
        {order ? "Bestelling versturen" : "Bericht versturen"}
      </button>
    </form>
  );
}

function Field({ label, name, type = "text", placeholder }: { label: string; name: string; type?: string; placeholder?: string }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-semibold mb-2">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        className="w-full rounded-world border-[1.5px] border-line bg-bg px-4 py-3 outline-none focus:border-brand"
      />
    </div>
  );
}
