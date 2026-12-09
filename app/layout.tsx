import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/inter-tight";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/fredoka";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import WorldShell from "@/components/WorldShell";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: `${site.name} – ${site.tagline}`, template: `%s · ${site.name}` },
  description: `3D-geprinte cadeaus, handige spullen en speelgoed, gemaakt door Stenn in ${site.place}.`,
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body>
        <WorldShell>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </WorldShell>
      </body>
    </html>
  );
}
