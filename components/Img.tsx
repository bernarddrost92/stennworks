import type { Photo } from "@/lib/photos";

// Toont een foto, of een strakke placeholder als de foto er nog niet is.
export default function Img({
  photo,
  label,
  className = "",
  imgClassName = "",
  eager = false,
}: {
  photo: Photo | null;
  label?: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}) {
  const pos = className.includes("absolute") ? "" : "relative";
  if (photo) {
    return (
      <div className={`${pos} overflow-hidden bg-soft ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.src}
          alt={photo.alt}
          loading={eager ? "eager" : "lazy"}
          className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`}
        />
      </div>
    );
  }
  return (
    <div className={`${pos} overflow-hidden placeholder ${className}`} role="img" aria-label={label ? `${label} – foto volgt` : "Foto volgt"}>
      <div className="absolute inset-0 grid place-items-center p-6 text-center">
        <div>
          <p className="placeholder-name">{label}</p>
          <p className="mt-2 text-[0.7rem] uppercase tracking-[0.18em] text-muted">Foto volgt</p>
        </div>
      </div>
    </div>
  );
}
