import { site } from "@/lib/site";

export default function PrinterStatus({ variant = "default" }: { variant?: "default" | "compact" | "glass" }) {
  const { capacity, booked, open, reopenNote } = site.printer;
  const free = Math.max(capacity - booked, 0);
  const isOpen = open && free > 0;
  const glass = variant === "glass";

  return (
    <div
      className={
        glass
          ? "rounded-world bg-white/10 backdrop-blur-md border border-white/20 p-5 text-white"
          : `rounded-world border border-line bg-surface ${variant === "compact" ? "p-4" : "p-6 md:p-8"}`
      }
    >
      <div className="flex items-center justify-between gap-4">
        <p className={`text-xs uppercase tracking-[0.16em] font-semibold ${glass ? "text-white/70" : "text-muted"}`}>Printer-status</p>
        <span className="inline-flex items-center gap-2 text-xs font-medium">
          <span className={`h-2 w-2 rounded-full ${isOpen ? "bg-emerald-400" : "bg-red-500"}`} />
          {isOpen ? "Open" : "Vol"}
        </span>
      </div>
      <p className={`heading mt-3 ${variant === "compact" ? "text-lg" : "text-2xl"}`}>
        {isOpen ? `Nog ${free} van ${capacity} plekken deze week` : "Deze week is de printer vol"}
      </p>
      <div className="mt-4 grid gap-1" style={{ gridTemplateColumns: `repeat(${capacity}, minmax(0, 1fr))` }} aria-hidden="true">
        {Array.from({ length: capacity }).map((_, i) => (
          <span
            key={i}
            className={`h-2 rounded-[2px] ${i < booked ? (glass ? "bg-white" : "bg-ink") : glass ? "bg-white/25" : "bg-soft"}`}
          />
        ))}
      </div>
      {variant === "default" && (
        <p className="mt-5 text-sm text-muted leading-relaxed">
          Stenn heeft één printer en gaat ook gewoon naar school. Daarom neemt hij per week een vast aantal bestellingen aan. {reopenNote}
        </p>
      )}
    </div>
  );
}
