import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 pt-24 text-center">
      <p className="text-5xl">🖨️</p>
      <h1 className="heading text-3xl mt-4">Deze pagina is nog niet geprint</h1>
      <p className="text-muted mt-3">Misschien staat hij nog in de wachtrij van Stenn.</p>
      <Link href="/" className="btn btn-primary mt-8">Terug naar home</Link>
    </div>
  );
}
