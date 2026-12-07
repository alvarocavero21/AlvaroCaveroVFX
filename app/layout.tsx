import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import ThemeToggle from "@/components/ui/theme-toggle";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  metadataBase: new URL("https://alvaro-cavero-vfx.vercel.app"),
  title: "Alvaro Cavero Jarne | VFX Artist",
  description:
    "Alvaro Cavero, VFX Artist based in Madrid. Specializing in photorealistic destruction, fire, water simulation and cinematic rendering for cinema and games. Houdini · Karma · Nuke · Unreal Engine.",
  keywords: ["VFX Artist", "Houdini", "Karma XPU", "Nuke", "Unreal Engine", "Pyro", "FLIP Fluids", "Destruction VFX"],
  authors: [{ name: "Alvaro Cavero Jarne" }],
  openGraph: {
    title: "Alvaro Cavero Jarne | VFX Artist",
    description: "Photorealistic FX for cinema and games: destruction, pyro and FLIP water in Houdini.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Non-blocking font load: <link> beats CSS @import for render-blocking */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Saira:ital,wght@1,900&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap"
        />
        {/* ACJ intro v3 (once per visit, skippable, ~2.3 s): the full name appears, the other letters burn into embers
            while A, C and J slide together into the ACJ mark, which flies onto the navbar's mark as the black burns
            away. Plain blocking script on purpose: it has to hide the page before the first paint.
            Source: public/acj-intro/acj-intro.js */}
        <link rel="stylesheet" href="/acj-intro/acj-intro.css" />
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/acj-intro/acj-intro.js" />
      </head>
      <body className="grain bg-bg">
        <Providers>
          {/* Theme toggle — top-right, same height as Navbar */}
          <div
            style={{
              position: "fixed",
              top: 0,
              right: 24,
              zIndex: 99999,
              display: "flex",
              alignItems: "center",
              height: 74,
            }}
          >
            <ThemeToggle />
          </div>
          {children}
        </Providers>
        {/* Vercel Web Analytics: private visit stats in the Vercel dashboard (no cookies) */}
        <Analytics />
      </body>
    </html>
  );
}
