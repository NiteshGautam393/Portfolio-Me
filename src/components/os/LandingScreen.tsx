"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useContent } from "@/components/ContentProvider";

// ─────────────────────────────────────────────────────────────
// The front door. Shown once on capable viewports before anything
// boots. Two choices presented side by side as little "screenshot"
// previews: the plain reading "Portfolio" and the full "Portfolio-OS"
// desktop. Nothing loads until a card is clicked - the OS only boots
// when "Portfolio-OS" is chosen.
// ─────────────────────────────────────────────────────────────

interface LandingScreenProps {
  onPortfolio: () => void;
  onPortfolioOS: () => void;
}

// A tiny faux-rendering of the reading view: the dark editorial site -
// voltage progress bar, sticky nav, big Anton hero, glow, marquee, stats.
function ReadingPreview() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-ink text-bone">
      {/* voltage scroll-progress bar */}
      <div className="absolute inset-x-0 top-0 h-[2px] w-2/5 bg-voltage" />
      {/* glow accent */}
      <div className="absolute -left-4 top-4 h-16 w-16 rounded-full bg-voltage/15 blur-md" />
      <div className="absolute right-2 top-8 h-16 w-16 rounded-full bg-uv/15 blur-md" />

      {/* nav */}
      <div className="relative flex items-center gap-2 border-b border-bone/15 px-3 pt-[6px] pb-[5px]">
        <span className="font-display text-[8px] uppercase leading-none">
          NG<span className="text-voltage">.</span>
        </span>
        <div className="ml-auto flex gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`h-[2px] w-3 rounded-[1px] ${i === 0 ? "bg-bone/80" : "bg-bone/30"}`} />
          ))}
        </div>
        <div className="h-[7px] w-6 border border-bone/30" />
      </div>

      {/* hero */}
      <div className="relative px-3 py-3">
        <div className="inline-flex items-center gap-1 border border-bone/20 px-1 py-[1px]">
          <span className="h-[3px] w-[3px] rounded-full bg-voltage" />
          <div className="h-[2px] w-6 rounded-[1px] bg-bone/40" />
        </div>
        <div className="mt-2 font-display text-[15px] uppercase leading-[0.85]">
          Nitesh
          <br />
          Gautam
        </div>
        <div className="mt-2 space-y-[3px]">
          <div className="h-[2px] w-full rounded-[1px] bg-bone/15" />
          <div className="h-[2px] w-4/5 rounded-[1px] bg-bone/15" />
        </div>
        <div className="mt-2 flex gap-1">
          <div className="h-[7px] w-10 bg-voltage" />
          <div className="h-[7px] w-8 border border-bone/30" />
        </div>
      </div>

      {/* marquee strip */}
      <div className="border-y border-bone/15 px-3 py-[3px]">
        <div className="flex gap-2">
          {[10, 7, 12, 6, 9].map((w, i) => (
            <div key={i} className="h-[2px] rounded-[1px] bg-bone/30" style={{ width: w }} />
          ))}
        </div>
      </div>

      {/* stat tiles */}
      <div className="grid grid-cols-4 gap-px bg-bone/10 px-3 py-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bg-ink pr-1">
            <div className="font-display text-[9px] leading-none text-voltage">0{i}</div>
            <div className="mt-[2px] h-[2px] w-4 rounded-[1px] bg-bone/30" />
          </div>
        ))}
      </div>
    </div>
  );
}

// A tiny faux-rendering of the desktop: gray field, bone menu bar,
// a couple of System-7 windows, and desktop icons.
function DesktopPreview() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#2e2e2e]">
      {/* mountain hint */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/30 to-transparent" />

      {/* menu bar */}
      <div className="absolute inset-x-0 top-0 flex h-[12px] items-center gap-1 border-b border-ink bg-bone px-1.5">
        <div className="h-[6px] w-[6px] rounded-[1px] bg-ink" />
        <div className="h-[3px] w-6 rounded-[1px] bg-ink/70" />
        <div className="h-[3px] w-3 rounded-[1px] bg-ink/40" />
        <div className="ml-auto h-[3px] w-4 rounded-[1px] bg-ink/40" />
      </div>

      {/* main window */}
      <div className="absolute left-[10%] top-[26%] w-[52%] border border-ink bg-bone shadow-[2px_2px_0_rgba(0,0,0,0.4)]">
        <div className="os-pinstripe flex h-[9px] items-center border-b border-ink px-1">
          <div className="h-[4px] w-[4px] border border-ink bg-bone" />
        </div>
        <div className="space-y-[3px] p-1.5">
          <div className="h-[3px] w-3/4 rounded-[1px] bg-ink/60" />
          <div className="h-[3px] w-full rounded-[1px] bg-ink/15" />
          <div className="h-[3px] w-5/6 rounded-[1px] bg-ink/15" />
        </div>
      </div>

      {/* secondary window peeking behind */}
      <div className="absolute left-[40%] top-[50%] w-[42%] border border-ink bg-bone shadow-[2px_2px_0_rgba(0,0,0,0.4)]">
        <div className="os-pinstripe flex h-[9px] items-center border-b border-ink px-1">
          <div className="h-[4px] w-[4px] border border-ink bg-bone" />
        </div>
        <div className="space-y-[3px] p-1.5">
          <div className="h-[3px] w-2/3 rounded-[1px] bg-ink/15" />
          <div className="h-[3px] w-full rounded-[1px] bg-ink/15" />
        </div>
      </div>

      {/* desktop icons */}
      <div className="absolute right-[6%] top-[22%] flex flex-col items-center gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col items-center gap-[2px]">
            <div className="h-[10px] w-[9px] border border-bone/70 bg-bone/10" />
            <div className="h-[2px] w-5 rounded-[1px] bg-bone/40" />
          </div>
        ))}
      </div>
    </div>
  );
}

function Card({
  title,
  blurb,
  onClick,
  onEnter,
  onLeave,
  className = "",
  hoverBorder = "hover:border-voltage",
  hoverFill = "group-hover:bg-voltage",
  children,
}: {
  title: string;
  blurb: string;
  onClick: () => void;
  onEnter?: () => void;
  onLeave?: () => void;
  className?: string;
  hoverBorder?: string;
  hoverFill?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
      className={`group flex flex-col overflow-hidden border border-bone/25 text-left transition-colors ${hoverBorder} ${className}`}
    >
      {/* screenshot preview */}
      <div className="aspect-[16/10] w-full shrink-0 overflow-hidden border-b border-bone/25">
        {children}
      </div>
      {/* label row — grows to fill the card so the hover fill reaches the
          bottom; fill matches this card's operator "channel" */}
      <div
        className={`flex flex-1 items-start justify-between px-4 py-3 transition-colors group-hover:text-ink ${hoverFill}`}
      >
        <span>
          <span className="block font-display text-xl uppercase leading-none">{title}</span>
          <span className="mt-1 block font-mono text-[11px] text-bone/55 group-hover:text-ink/70">
            {blurb}
          </span>
        </span>
        <ArrowUpRight size={24} className="shrink-0" />
      </div>
    </button>
  );
}

// The portrait is the same source image for every layer; overlays are
// confined to the figure by masking with the PNG's own alpha silhouette.
// maskSize "cover" so it tracks the object-cover figure.
const SILHOUETTE: React.CSSProperties = {
  maskImage: "url(/landing_nitesh.png)",
  WebkitMaskImage: "url(/landing_nitesh.png)",
  maskSize: "cover",
  WebkitMaskSize: "cover",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
  maskPosition: "center 18%",
  WebkitMaskPosition: "center 18%",
};

type FeedMode = "idle" | "reading" | "os";

// Per-mode treatment: the figure recolors, the scan effects swell, the
// glow shifts. Hovering a card previews that surface's "channel".
const FEED: Record<
  FeedMode,
  { filter: string; glow: string; beam: string; scan: number; sweep: number; caption: string }
> = {
  idle: {
    filter: "grayscale(1) brightness(1.05) contrast(1.08)",
    glow: "rgba(228,255,26,0.18)",
    beam: "rgba(228,255,26,0.5)",
    scan: 0.32,
    sweep: 0.22,
    caption: "Standby",
  },
  reading: {
    filter: "sepia(0.5) saturate(1.5) hue-rotate(-12deg) brightness(1.22) contrast(1.05)",
    glow: "rgba(228,255,26,0.28)",
    beam: "rgba(228,255,26,0.55)",
    scan: 0.1,
    sweep: 0.12,
    caption: "Reading mode",
  },
  os: {
    // soft warm "champagne CRT phosphor" — retro, distinct from the voltage
    // portfolio glow, gently warm without the orange amber
    filter:
      "grayscale(1) sepia(0.42) saturate(1.35) hue-rotate(-6deg) brightness(1.16) contrast(1.18) drop-shadow(0 0 14px rgba(222,205,158,0.3))",
    glow: "rgba(222,205,158,0.34)",
    beam: "rgba(222,205,158,0.5)",
    scan: 0.5,
    sweep: 0.45,
    caption: "OS mode",
  },
};

// The "operator feed" — a HUD-framed, CRT-treated portrait panel sized to
// match a card. Glow + brackets are children of the panel, so they track
// the photo exactly. It reacts to whichever card is hovered.
function OperatorFeed({ mode }: { mode: FeedMode }) {
  const feed = FEED[mode];
  return (
    <div className="flex select-none flex-col overflow-hidden border border-bone/25" aria-hidden="true">
      {/* viewport fills the whole panel height (matches the cards via grid stretch) */}
      <div className="relative w-full flex-1 overflow-hidden bg-ink">
        {/* glow — a blurred copy of the figure's own silhouette, so it sits
            exactly behind the photo no matter how it's cropped or focused */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{ filter: "blur(32px)" }}
        >
          <div className="absolute inset-0" style={{ ...SILHOUETTE, background: feed.glow }} />
        </div>

        {/* the feed, gently flickering as a whole */}
        <div className="rv-feed-flicker absolute inset-0">
          {/* figure — recolors per mode */}
          <div
            className="absolute inset-0 transition-[filter] duration-500"
            style={{ filter: feed.filter }}
          >
            {[0, 1, 2].map((i) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={i}
                src="/landing_nitesh.png"
                alt=""
                draggable={false}
                className="absolute inset-0 h-full w-full object-cover object-[center_18%]"
              />
            ))}
          </div>
          {/* CRT scanlines, confined to the silhouette */}
          <div
            className="rv-crt-lines absolute inset-0 transition-opacity duration-500"
            style={{ ...SILHOUETTE, opacity: feed.scan }}
          />
          {/* scanning beam sweeping down the figure (color follows the mode) */}
          <div
            className="rv-scan-sweep absolute inset-0 transition-opacity duration-500"
            style={{ ...SILHOUETTE, opacity: feed.sweep, ["--beam" as string]: feed.beam }}
          />
        </div>

        {/* HUD corner brackets, hugging the photo */}
        <div
          className="pointer-events-none absolute inset-2 transition-opacity duration-500"
          style={{ opacity: mode === "idle" ? 0.55 : 1 }}
        >
          <span className="absolute left-0 top-0 h-5 w-5 border-l border-t border-voltage/70" />
          <span className="absolute right-0 top-0 h-5 w-5 border-r border-t border-voltage/70" />
          <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-voltage/70" />
          <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-voltage/70" />
        </div>

        {/* the NG mark — fused-ink variant (same as the OS logo) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/ng-logo.png"
          alt=""
          draggable={false}
          className="absolute left-3 top-3 h-20 w-auto"
        />
      </div>
    </div>
  );
}

export default function LandingScreen({ onPortfolio, onPortfolioOS }: LandingScreenProps) {
  const { profile } = useContent();
  const [mode, setMode] = useState<FeedMode>("idle");

  return (
    <main className="fixed inset-0 z-[1500] overflow-hidden bg-ink px-6 text-bone">
      {/* faint dotted texture behind everything */}
      <div className="fs-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      {/* content */}
      <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-center">
        <h1 className="font-display text-3xl uppercase leading-[1.05] md:text-4xl">
          {profile.name}
        </h1>
        <p className="mt-2 font-mono text-[12px] uppercase tracking-[0.25em] text-bone/45">
          Choose how you want to look around.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          <Card
            title="Portfolio"
            blurb="Classic reading view - everything, top to bottom."
            onClick={onPortfolio}
            onEnter={() => setMode("reading")}
            onLeave={() => setMode("idle")}
            className="rounded-tl-[10px]"
          >
            <ReadingPreview />
          </Card>
          <OperatorFeed mode={mode} />
          <Card
            title="Portfolio-OS"
            blurb="Interactive desktop - boot it up and explore."
            onClick={onPortfolioOS}
            onEnter={() => setMode("os")}
            onLeave={() => setMode("idle")}
            className="rounded-br-[10px]"
            hoverBorder="hover:border-[#decd9e]"
            hoverFill="group-hover:bg-[#decd9e]"
          >
            <DesktopPreview />
          </Card>
        </div>
      </div>
    </main>
  );
}
