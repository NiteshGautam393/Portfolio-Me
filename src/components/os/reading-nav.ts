"use client";

import { useEffect, useState } from "react";
import { READING_SECTIONS, pathForSurface } from "./routing";

// Smooth-scroll to a reading section and rewrite the path without a reload.
// `id` may be "top" for the hero (→ /portfolio). Uses replaceState so the
// section in the URL is always "where you are" rather than a history trail —
// the browser Back button steps between surfaces, not between sections.
export function goToSection(id: string) {
  const el = document.getElementById(id === "top" ? "top" : id);
  el?.scrollIntoView({ behavior: "smooth", block: "start" });
  const url = id === "top" ? pathForSurface("reading") : pathForSurface("reading", id);
  if (typeof window !== "undefined" && window.location.pathname !== url) {
    window.history.replaceState(null, "", url);
  }
}

// Watch which section is in view; keep `/portfolio/<section>` in sync as the
// user scrolls, and report the active id (used for the desktop nav underline).
// Only runs while `enabled` (i.e. the reading surface is actually shown) so it
// never clobbers the /portfolio-os URL while the hidden reading view sits in
// the DOM.
export function useReadingScrollSpy(enabled: boolean): string {
  const [active, setActive] = useState<string>(READING_SECTIONS[0]);
  useEffect(() => {
    if (!enabled) return;
    const ids = ["top", ...READING_SECTIONS];
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const id = e.target.id;
          if (id !== "top") setActive(id);
          const url = id === "top" ? pathForSurface("reading") : pathForSurface("reading", id);
          if (window.location.pathname !== url) window.history.replaceState(null, "", url);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [enabled]);
  return active;
}

// On a deep link like /portfolio/experience, jump straight to that section
// once the view has mounted. Instant (no smooth) so it feels like a real page
// load rather than an animated scroll.
export function useInitialSectionScroll(section: string | null | undefined) {
  useEffect(() => {
    if (!section) return;
    const el = document.getElementById(section);
    if (el) el.scrollIntoView({ behavior: "auto", block: "start" });
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
