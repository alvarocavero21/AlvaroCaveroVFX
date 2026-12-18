// Snap sections: 0 = Hero, 1 = Showreel, 2 = Work, 3 = Contact (same order as app/page.tsx and SnapScrollContainer).
// The site opens on the Showreel. SnapScrollContainer keeps the live section in window.__snapSection, so components that
// mount later (they're loaded with next/dynamic) start in the right state instead of assuming the Hero.
export const START_SECTION = 1;

export function currentSection(): number {
  if (typeof window === "undefined") return START_SECTION;
  const s = (window as unknown as { __snapSection?: number }).__snapSection;
  return typeof s === "number" ? s : START_SECTION;
}

export function setCurrentSection(s: number) {
  (window as unknown as { __snapSection?: number }).__snapSection = s;
}
