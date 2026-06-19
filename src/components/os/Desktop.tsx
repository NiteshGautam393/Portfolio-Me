"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import MenuBar from "./MenuBar";
import Window from "./Window";
import { useWindowManager } from "@/hooks/useWindowManager";
import { desktopApps, getApp, type AppDef } from "@/lib/apps";
import { OSProvider, type OSDoc } from "./os-context";
import { setSoundEnabled, playOpen, playClose, playClick } from "@/lib/sounds";

// ─────────────────────────────────────────────────────────────
// niteshOS desktop (Phase 2). Icons + menus are generated from the app
// registry and open real windows. App bodies that wrap existing
// sections are wired in Phase 3 - until then a window shows a
// placeholder. The "About This Computer" app already has a real body.
// ─────────────────────────────────────────────────────────────

// Icon grid - dropped icons snap to a cell and never overlap.
const CELL_W = 76;
const CELL_H = 88;
const GRID_X0 = 8;
const GRID_Y0 = 36;
const ICON_W = 64;
const ICON_H = 74;

type XY = { x: number; y: number };

const cellToXY = (col: number, row: number): XY => ({
  x: GRID_X0 + col * CELL_W,
  y: GRID_Y0 + row * CELL_H,
});

const gridBounds = (vw: number, vh: number) => ({
  maxCol: Math.max(0, Math.floor((vw - GRID_X0 - ICON_W) / CELL_W)),
  maxRow: Math.max(0, Math.floor((vh - GRID_Y0 - ICON_H) / CELL_H)),
});

const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));

// Snap (x,y) to the nearest free grid cell, skipping cells held by others.
function resolvePlacement(id: string, x: number, y: number, all: Record<string, XY>, vw: number, vh: number): XY {
  const { maxCol, maxRow } = gridBounds(vw, vh);
  const col = clampInt((x - GRID_X0) / CELL_W, 0, maxCol);
  const row = clampInt((y - GRID_Y0) / CELL_H, 0, maxRow);

  const occupied = new Set<string>();
  for (const key in all) {
    if (key === id) continue;
    const c = clampInt((all[key].x - GRID_X0) / CELL_W, 0, maxCol);
    const r = clampInt((all[key].y - GRID_Y0) / CELL_H, 0, maxRow);
    occupied.add(`${c},${r}`);
  }

  if (!occupied.has(`${col},${row}`)) return cellToXY(col, row);

  // Spiral outward (rings) for the closest free cell.
  for (let radius = 1; radius <= maxCol + maxRow + 2; radius++) {
    for (let dr = -radius; dr <= radius; dr++) {
      for (let dc = -radius; dc <= radius; dc++) {
        if (Math.max(Math.abs(dr), Math.abs(dc)) !== radius) continue;
        const nc = col + dc;
        const nr = row + dr;
        if (nc < 0 || nr < 0 || nc > maxCol || nr > maxRow) continue;
        if (!occupied.has(`${nc},${nr}`)) return cellToXY(nc, nr);
      }
    }
  }
  return cellToXY(col, row);
}

// Default right-side column layout for the current viewport.
function defaultLayout(vw: number, vh: number): Record<string, XY> {
  const { maxCol, maxRow } = gridBounds(vw, vh);
  const perCol = maxRow + 1;
  const pos: Record<string, XY> = {};
  desktopApps().forEach((app, i) => {
    pos[app.id] = cellToXY(maxCol - Math.floor(i / perCol), i % perCol);
  });
  return pos;
}

export default function Desktop({
  onRestart,
  onShutDown,
  onExit,
}: {
  onRestart?: () => void;
  onShutDown?: () => void;
  onExit?: () => void;
}) {
  const wm = useWindowManager();
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef({
    w: typeof window !== "undefined" ? window.innerWidth : 1200,
    h: typeof window !== "undefined" ? window.innerHeight : 800,
  });
  const movedRef = useRef<Set<string>>(new Set()); // icons the user has dragged
  const [viewport, setViewport] = useState({ w: 1200, h: 800 });
  const [soundOn, setSoundOn] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);

  // Free-placed desktop icons, snapped to a grid (no overlap). Initialised
  // as a right-side column; the user can drag each one anywhere.
  const [iconPos, setIconPos] = useState<Record<string, XY>>(() =>
    defaultLayout(
      typeof window !== "undefined" ? window.innerWidth : 1200,
      typeof window !== "undefined" ? window.innerHeight : 800
    )
  );

  // Live drag (no snapping yet).
  const moveIcon = useCallback((id: string, x: number, y: number) => {
    setIconPos((p) => ({ ...p, [id]: { x, y } }));
  }, []);

  // On drop: snap to the nearest free cell so icons never overlap.
  const dropIcon = useCallback((id: string) => {
    movedRef.current.add(id);
    setIconPos((p) => {
      const cur = p[id];
      if (!cur) return p;
      const resolved = resolvePlacement(id, cur.x, cur.y, p, window.innerWidth, window.innerHeight);
      return { ...p, [id]: resolved };
    });
  }, []);

  // The desktop owns scroll-lock policy: the OS fills the viewport and
  // never scrolls the page. Restored on unmount.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Track surface size (also fires on browser zoom) and reflow icons so
  // they never overflow: default icons re-anchor to the right column,
  // moved icons scale proportionally, all clamped into bounds.
  useEffect(() => {
    const measure = () => {
      const el = surfaceRef.current;
      const w = el?.clientWidth ?? window.innerWidth;
      const h = el?.clientHeight ?? window.innerHeight;
      setViewport({ w, h });

      const old = viewportRef.current;
      const sx = old.w ? w / old.w : 1;
      const sy = old.h ? h / old.h : 1;
      const def = defaultLayout(w, h);

      setIconPos((pos) => {
        const next: Record<string, XY> = {};
        for (const app of desktopApps()) {
          const id = app.id;
          if (!movedRef.current.has(id)) {
            next[id] = def[id];
          } else {
            const cur = pos[id] ?? def[id];
            next[id] = {
              x: Math.max(2, Math.min(w - ICON_W, cur.x * sx)),
              y: Math.max(GRID_Y0, Math.min(h - ICON_H, cur.y * sy)),
            };
          }
        }
        return next;
      });
      viewportRef.current = { w, h };
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Keep the sound module's enabled flag in sync with UI state.
  useEffect(() => {
    setSoundEnabled(soundOn);
  }, [soundOn]);

  const openApp = useCallback(
    (id: string) => {
      const app = getApp(id);
      if (!app) return;
      wm.open(id, { title: app.title, w: app.defaultSize.w, h: app.defaultSize.h });
      playOpen();
    },
    [wm]
  );

  // Markdown doc viewer (one reusable window; opening another doc swaps
  // its content + title and refocuses it).
  const [doc, setDoc] = useState<OSDoc | null>(null);
  const openDoc = useCallback(
    (title: string, md: string) => {
      setDoc({ title, md });
      const app = getApp("document");
      wm.open("document", {
        title: `${title} - Document`,
        w: app?.defaultSize.w ?? 640,
        h: app?.defaultSize.h ?? 540,
      });
      playOpen();
    },
    [wm]
  );

  const closeWin = useCallback(
    (id: string) => {
      wm.close(id);
      playClose();
    },
    [wm]
  );

  const closeAll = useCallback(() => {
    wm.windows.map((w) => w.id).forEach((id) => wm.close(id));
    playClose();
  }, [wm]);

  const toggleSound = useCallback(() => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playClick();
  }, [soundOn]);

  return (
    <OSProvider value={{ openApp, openDoc, currentDoc: doc }}>
    <div
      ref={surfaceRef}
      className="os-desktop fixed inset-0 overflow-hidden font-body text-bone"
      onPointerDown={() => setSelected(null)}
    >
      {/* Static mountain background image. */}
      <div className="os-mountains" aria-hidden="true" />

      <MenuBar
        soundOn={soundOn}
        onToggleSound={toggleSound}
        onOpen={openApp}
        onAbout={() => openApp("about-this-computer")}
        onCloseAll={closeAll}
        onRestart={onRestart}
        onShutDown={onShutDown}
        onExit={onExit}
        hasWindows={wm.windows.length > 0}
        activeApp={getApp(wm.windows.find((w) => w.focused)?.id ?? "")?.title ?? null}
      />

      {/* Desktop icons - free-placed, draggable (generated from the registry) */}
      {desktopApps().map((app) => (
        <DesktopIcon
          key={app.id}
          app={app}
          pos={iconPos[app.id] ?? { x: 40, y: 40 }}
          selected={selected === app.id}
          onSelect={() => setSelected(app.id)}
          onOpen={() => openApp(app.id)}
          onMove={(x, y) => moveIcon(app.id, x, y)}
          onDrop={() => dropIcon(app.id)}
        />
      ))}

      {/* Open windows */}
      {wm.windows.map((win) => {
        const app = getApp(win.id);
        const Body = app?.Body;
        return (
          <Window
            key={win.id}
            win={win}
            onFocus={() => wm.focus(win.id)}
            onClose={() => closeWin(win.id)}
            onZoom={() => wm.zoom(win.id, viewport)}
            onMove={(x, y) => wm.move(win.id, x, y)}
            onResize={(w, h) => wm.resize(win.id, w, h)}
            onSetRect={(rect) => wm.setRect(win.id, rect)}
          >
            {Body ? <Body /> : <Placeholder title={app?.title ?? win.title} />}
          </Window>
        );
      })}
    </div>
    </OSProvider>
  );
}

function DesktopIcon({
  app,
  pos,
  selected,
  onSelect,
  onOpen,
  onMove,
  onDrop,
}: {
  app: AppDef;
  pos: { x: number; y: number };
  selected: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onMove: (x: number, y: number) => void;
  onDrop: () => void;
}) {
  const Icon = app.icon;
  const drag = useRef<{ dx: number; dy: number; moved: boolean } | null>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    onSelect();
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    if (Math.abs(e.clientX - (drag.current.dx + pos.x)) > 3) drag.current.moved = true;
    const nx = Math.max(2, Math.min(window.innerWidth - 66, e.clientX - drag.current.dx));
    const ny = Math.max(30, Math.min(window.innerHeight - 70, e.clientY - drag.current.dy));
    onMove(nx, ny);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const moved = drag.current?.moved ?? false;
    drag.current = null;
    const el = e.currentTarget as HTMLElement;
    if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId);
    if (moved) onDrop();
  };

  return (
    <button
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen();
      }}
      style={{ left: pos.x, top: pos.y }}
      className="group absolute flex w-16 cursor-grab flex-col items-center gap-1 text-center active:cursor-grabbing"
      aria-label={`${app.title} (double-click to open)`}
    >
      {/* Hover hint - below the icon so it never hides under the menu bar */}
      <span className="pointer-events-none absolute top-full left-1/2 z-10 mt-1 hidden -translate-x-1/2 whitespace-nowrap border border-ink bg-bone px-1.5 py-0.5 font-pixel text-[10px] text-ink group-hover:block">
        Double-click to open
      </span>
      <span
        className={`flex h-11 w-12 items-center justify-center border border-ink ${
          selected ? "bg-ink text-bone" : "bg-bone text-ink"
        }`}
      >
        <Icon size={22} strokeWidth={1.75} />
      </span>
      <span
        className={`font-pixel text-[11px] leading-tight px-1 ${
          selected ? "bg-voltage text-ink" : "bg-ink/70 text-bone"
        }`}
      >
        {app.title}
      </span>
    </button>
  );
}

function Placeholder({ title }: { title: string }) {
  return (
    <div className="p-5 font-body text-[13px] text-ink leading-relaxed">
      <p className="font-display uppercase text-xl mb-2">{title}</p>
      <p className="text-ink/70">
        This app opens correctly. Its real content is wired in Phase 3.
      </p>
    </div>
  );
}