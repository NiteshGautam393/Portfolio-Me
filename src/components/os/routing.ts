// ─────────────────────────────────────────────────────────────
// URL scheme for the site. Everything is still one client app driven by
// state, but the address bar now reflects where you are:
//
//   /                      → landing (the chooser)
//   /portfolio             → reading view (single scrolling page)
//   /portfolio/<section>   → reading view scrolled to that section
//   /portfolio-os          → the desktop OS
//
// Section navigation is hash-free: clicking a nav item smooth-scrolls and
// rewrites the path (no reload), and scrolling updates it back. Deep links
// land on the right surface and scroll to the right section.
// ─────────────────────────────────────────────────────────────

export type Surface = "landing" | "reading" | "os";

// The scrollable sections of the reading view, in document order. The id is
// also the URL slug (e.g. #projects → /portfolio/projects).
export const READING_SECTIONS = [
  "about",
  "experience",
  "projects",
  "research",
  "contact",
] as const;

export type SectionId = (typeof READING_SECTIONS)[number];

function isSection(value: string): value is SectionId {
  return (READING_SECTIONS as readonly string[]).includes(value);
}

// Build the path for a surface (+ optional reading section).
export function pathForSurface(surface: Surface, section?: string | null): string {
  if (surface === "landing") return "/";
  if (surface === "os") return "/portfolio-os";
  if (section && isSection(section)) return `/portfolio/${section}`;
  return "/portfolio";
}

// Map a pathname back to a surface + section (the inverse of pathForSurface).
export function parsePath(pathname: string): { surface: Surface; section: SectionId | null } {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/") return { surface: "landing", section: null };
  if (clean === "/portfolio-os" || clean === "/os") return { surface: "os", section: null };
  if (clean === "/portfolio") return { surface: "reading", section: null };
  const m = clean.match(/^\/portfolio\/([^/]+)$/);
  if (m && isSection(m[1])) return { surface: "reading", section: m[1] };
  // Unknown path: treat as the landing front door.
  return { surface: "landing", section: null };
}
