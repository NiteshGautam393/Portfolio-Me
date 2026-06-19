"use client";

import { useCallback, useState } from "react";

// ─────────────────────────────────────────────────────────────
// niteshOS window manager - the single source of truth for which
// windows are open, where they are, their stacking order, and which
// one is focused. Window bodies are looked up elsewhere (app registry);
// this hook only knows ids + geometry + z-order.
// ─────────────────────────────────────────────────────────────

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WindowState extends Rect {
  /** Stable app id (also the registry key). One window per app for now. */
  id: string;
  title: string;
  z: number;
  focused: boolean;
  maximized: boolean;
  /** Saved rect to restore to when un-zooming. */
  restore?: Rect;
}

export interface OpenOptions {
  title: string;
  w?: number;
  h?: number;
  x?: number;
  y?: number;
}

const MIN_W = 240;
const MIN_H = 160;

// Cascade successive windows so they don't stack exactly on top.
const CASCADE = 28;

export interface WindowManager {
  windows: WindowState[];
  open: (id: string, opts: OpenOptions) => void;
  close: (id: string) => void;
  focus: (id: string) => void;
  move: (id: string, x: number, y: number) => void;
  resize: (id: string, w: number, h: number) => void;
  setRect: (id: string, rect: Rect) => void;
  zoom: (id: string, viewport: { w: number; h: number }) => void;
  isOpen: (id: string) => boolean;
}

export function useWindowManager(): WindowManager {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [topZ, setTopZ] = useState(100);

  const focus = useCallback((id: string) => {
    setTopZ((z) => {
      const next = z + 1;
      setWindows((ws) =>
        ws.map((w) => ({ ...w, z: w.id === id ? next : w.z, focused: w.id === id }))
      );
      return next;
    });
  }, []);

  const open = useCallback(
    (id: string, opts: OpenOptions) => {
      setWindows((ws) => {
        const existing = ws.find((w) => w.id === id);
        const nextZ = topZ + 1;
        if (existing) {
          // Already open → bring to front, focus, and refresh the title
          // (reused windows like the doc viewer change title per content).
          return ws.map((w) =>
            w.id === id
              ? { ...w, z: nextZ, focused: true, title: opts.title }
              : { ...w, focused: false }
          );
        }
        const w = opts.w ?? 560;
        const h = opts.h ?? 420;
        const count = ws.length;
        const x = opts.x ?? 120 + count * CASCADE;
        const y = opts.y ?? 96 + count * CASCADE;
        const win: WindowState = {
          id,
          title: opts.title,
          x,
          y,
          w,
          h,
          z: nextZ,
          focused: true,
          maximized: false,
        };
        return [...ws.map((o) => ({ ...o, focused: false })), win];
      });
      setTopZ((z) => z + 1);
    },
    [topZ]
  );

  const close = useCallback((id: string) => {
    setWindows((ws) => {
      const remaining = ws.filter((w) => w.id !== id);
      // Re-focus the top-most remaining window.
      if (remaining.length) {
        const top = remaining.reduce((a, b) => (a.z >= b.z ? a : b));
        return remaining.map((w) => ({ ...w, focused: w.id === top.id }));
      }
      return remaining;
    });
  }, []);

  const move = useCallback((id: string, x: number, y: number) => {
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, x, y } : w)));
  }, []);

  const resize = useCallback((id: string, w: number, h: number) => {
    setWindows((ws) =>
      ws.map((win) =>
        win.id === id ? { ...win, w: Math.max(MIN_W, w), h: Math.max(MIN_H, h) } : win
      )
    );
  }, []);

  // Resize from any edge/corner - sets the whole rect (used for n/w edges
  // where position moves too). Min size clamped here.
  const setRect = useCallback((id: string, rect: Rect) => {
    setWindows((ws) =>
      ws.map((win) =>
        win.id === id
          ? { ...win, x: rect.x, y: rect.y, w: Math.max(MIN_W, rect.w), h: Math.max(MIN_H, rect.h) }
          : win
      )
    );
  }, []);

  const zoom = useCallback((id: string, viewport: { w: number; h: number }) => {
    setWindows((ws) =>
      ws.map((w) => {
        if (w.id !== id) return w;
        if (w.maximized && w.restore) {
          return { ...w, ...w.restore, maximized: false, restore: undefined };
        }
        const pad = 8;
        return {
          ...w,
          restore: { x: w.x, y: w.y, w: w.w, h: w.h },
          x: pad,
          y: 28 + pad, // below the menu bar
          w: viewport.w - pad * 2,
          h: viewport.h - 28 - pad * 2,
          maximized: true,
        };
      })
    );
  }, []);

  const isOpen = useCallback(
    (id: string) => windows.some((w) => w.id === id),
    [windows]
  );

  return { windows, open, close, focus, move, resize, setRect, zoom, isOpen };
}
