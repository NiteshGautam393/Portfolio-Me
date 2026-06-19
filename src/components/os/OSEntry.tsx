"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import ReadingView from "./ReadingView";
import ReadingViewMobile from "./ReadingViewMobile";
import OSRoot from "./OSRoot";
import LandingScreen from "./LandingScreen";
import { parsePath, pathForSurface, type SectionId, type Surface } from "./routing";
import { ContentProvider } from "@/components/ContentProvider";
import { type SiteContent } from "@/data/content";

// ─────────────────────────────────────────────────────────────
// Top-level entry. Server-renders the reading fallback (so crawlers /
// no-JS / screen readers / mobile get the full content), then on capable
// viewports enhances into the requested surface. The reading view is the
// automatic fallback whenever the OS / landing can't be shown.
//
// The address bar drives (and reflects) the surface — see routing.ts:
//   /  → landing   /portfolio → reading   /portfolio-os → OS
// Each route renders this component with the matching `initialSurface`;
// switching surfaces in-app updates the URL (pushState) without a reload,
// and Back/Forward (popstate) re-derives the surface from the path.
//
// To avoid a flash of the reading ("magazine") page before the boot
// screen appears, an opaque black pre-boot cover is part of the SSR
// output and stays on top until the client has decided what to show. A
// <noscript> rule hides that cover so no-JS users still see the reading
// page rather than a black screen.
//
// "Capable" = wide enough (≥768px) AND not reduced-motion.
// ─────────────────────────────────────────────────────────────

// Run before paint on the client so the cover is removed / boot shown
// without a flash; fall back to useEffect on the server.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function isCapable(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  const wide = window.matchMedia("(min-width: 768px)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return wide && !reduce;
}

// A real touch device (phone / tablet) — true regardless of orientation, so a
// landscape phone is still "mobile". Laptops (fine pointer) are never mobile,
// so their experience is left completely unchanged.
function isMobileDevice(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  // Narrow viewports count too — so DevTools device/responsive mode previews
  // the mobile view, and resized windows get the right layout.
  const narrow = window.matchMedia("(max-width: 767px)").matches;
  return touch || narrow;
}

// Internal mode mirrors the surface but distinguishes the booted desktop.
type Mode = "reading" | "landing" | "desktop";

function modeForSurface(surface: Surface): Mode {
  if (surface === "os") return "desktop";
  if (surface === "landing") return "landing";
  return "reading";
}

// On a capable desktop we honor the requested surface; otherwise (mobile is
// handled separately) we fall back to the reading view.
function resolveDesktopMode(surface: Surface): Mode {
  if (surface === "os" && isCapable()) return "desktop";
  if (surface === "landing" && isCapable()) return "landing";
  return "reading";
}

export default function OSEntry({
  content,
  initialSurface = "landing",
  initialSection = null,
}: {
  content: SiteContent;
  initialSurface?: Surface;
  initialSection?: SectionId | null;
}) {
  // "reading" = the magazine fallback (also the SSR / no-JS / mobile view).
  // "landing" = the two-button front door shown on capable viewports.
  // "desktop" = the booted niteshOS experience.
  const [mode, setMode] = useState<Mode>("reading");
  // Did the user reach the reading view by choosing "Portfolio" on the
  // landing screen? If so we offer a way back to the chooser.
  const [chosePortfolio, setChosePortfolio] = useState(false);
  const [revealed, setRevealed] = useState(false);
  // On touch devices we serve a dedicated mobile reading view and nothing
  // else (no landing, no OS). Detected after mount so SSR/first paint match.
  const [isMobile, setIsMobile] = useState(false);
  const readingRef = useRef<HTMLDivElement | null>(null);
  // Mirror of `mode` for event listeners registered once (resize/popstate).
  const modeRef = useRef<Mode>(mode);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  // Switch surface in-app and reflect it in the URL (no reload). pushState so
  // Back returns to the previous surface.
  const goToSurface = useCallback((surface: Surface) => {
    setMode(modeForSurface(surface));
    if (surface === "landing") setChosePortfolio(false);
    if (typeof window !== "undefined") {
      const url = pathForSurface(surface);
      if (window.location.pathname !== url) window.history.pushState(null, "", url);
    }
  }, []);

  // Decide before first paint, then drop the pre-boot cover.
  useIsoLayoutEffect(() => {
    // We manage scroll ourselves (deep links scroll to a section; everything
    // else starts at the top). Stop the browser restoring a stale position —
    // it was leaving phones parked partway down the page.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const mobile = isMobileDevice();
    setIsMobile(mobile);
    if (mobile) {
      // Phones always get the mobile reading view (any surface, any section).
      // Section scroll is handled inside ReadingViewMobile.
    } else {
      setMode(resolveDesktopMode(initialSurface));
      if (initialSurface === "reading") setChosePortfolio(false);
    }
    // No section target → ensure we open at the top. (Section scroll is done
    // by the view that owns the matching ids, once it mounts.)
    if (!initialSection) window.scrollTo(0, 0);
    setRevealed(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-evaluate mobile vs desktop on resize (covers DevTools device mode and
  // window resizing), and drop back to the reading fallback if too small.
  useEffect(() => {
    const onResize = () => {
      // Once inside the booted desktop OS, stay there. Zooming in shrinks the
      // effective viewport width below 768px, but that shouldn't eject the
      // user out to the reading fallback.
      if (modeRef.current === "desktop") return;
      setIsMobile(isMobileDevice());
      if (!window.matchMedia("(min-width: 768px)").matches && modeRef.current !== "reading") {
        setChosePortfolio(false);
        setMode("reading");
        const url = pathForSurface("reading");
        if (window.location.pathname !== url) window.history.replaceState(null, "", url);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Back/Forward: re-derive the surface from the path. For reading we also
  // scroll to the section the URL points at (or the top for /portfolio).
  useEffect(() => {
    const onPop = () => {
      const { surface, section } = parsePath(window.location.pathname);
      if (isMobileDevice()) {
        setIsMobile(true);
        if (surface === "reading") {
          document.getElementById(section ?? "top")?.scrollIntoView({ behavior: "smooth" });
        }
        return;
      }
      const next = resolveDesktopMode(surface);
      setMode(next);
      if (surface === "landing") setChosePortfolio(false);
      if (next === "reading") {
        document.getElementById(section ?? "top")?.scrollIntoView({ behavior: "smooth" });
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Keep the covered reading view out of the tab order / a11y tree
  // whenever it isn't the surface being shown.
  useEffect(() => {
    const el = readingRef.current;
    if (el) (el as HTMLDivElement & { inert: boolean }).inert = mode !== "reading";
  }, [mode]);

  // Phones (any orientation) get only the mobile reading view. This branch
  // runs after all hooks, and only flips true after mount, so SSR / the first
  // client render still match the desktop tree below (no hydration mismatch).
  if (isMobile) {
    return (
      <ContentProvider value={content}>
        <ReadingViewMobile initialSection={initialSection} />
      </ContentProvider>
    );
  }

  return (
    <ContentProvider value={content}>
      {/* Reading view stays in the SSR markup for crawlers / no-JS, but is
          fully hidden once the client switches to the landing or desktop -
          otherwise its sticky nav would poke through over the OS chrome. */}
      <div ref={readingRef} aria-hidden={mode !== "reading"} className={mode === "reading" ? undefined : "hidden"}>
        {/* When the reading view was chosen from the landing screen, the
            nav shows a way back to the chooser. */}
        <ReadingView
          urlSync={mode === "reading"}
          initialSection={initialSection}
          onBack={chosePortfolio ? () => goToSurface("landing") : undefined}
        />
      </div>

      {mode === "landing" && (
        <LandingScreen
          onPortfolio={() => {
            setChosePortfolio(true);
            goToSurface("reading");
          }}
          onPortfolioOS={() => goToSurface("os")}
        />
      )}

      {mode === "desktop" && <OSRoot onExit={() => goToSurface("landing")} />}

      {/* Pre-boot cover: hides the SSR reading page until the client decides.
          Hidden for no-JS visitors so they still get the reading page. */}
      {!revealed && <div className="preboot-cover fixed inset-0 z-[3000] bg-black" aria-hidden="true" />}
      <noscript>
        <style>{`.preboot-cover{display:none !important}`}</style>
      </noscript>
    </ContentProvider>
  );
}
