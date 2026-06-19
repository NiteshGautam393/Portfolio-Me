"use client";

import { useRef } from "react";
import type { ReactNode } from "react";
import { ArrowDownLeft, ArrowUpRight, X } from "lucide-react";
import type { WindowState } from "@/hooks/useWindowManager";

// ─────────────────────────────────────────────────────────────
// System 7 window chrome. Bone body, hard 1px ink border, zero
// radius, hard offset shadow. Pinstripe title bar with a close box
// (top-left) and zoom box (top-right). Drag from the title bar and
// resize from the bottom-right grow box, both via pointer capture so
// we never attach capture-phase listeners to window (which would
// fight Finder's own resize handlers).
// ─────────────────────────────────────────────────────────────

interface WindowProps {
  win: WindowState;
  onFocus: () => void;
  onClose: () => void;
  onZoom: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (w: number, h: number) => void;
  onSetRect: (rect: { x: number; y: number; w: number; h: number }) => void;
  children: ReactNode;
}

const MENU_BAR_H = 28;
const MIN_W = 240;
const MIN_H = 160;

type Dir = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

export default function Window({
  win,
  onFocus,
  onClose,
  onZoom,
  onMove,
  onResize,
  onSetRect,
  children,
}: WindowProps) {
  const dragRef = useRef<{ dx: number; dy: number } | null>(null);
  const resizeRef = useRef<
    { dir: Dir; sx: number; sy: number; x: number; y: number; w: number; h: number } | null
  >(null);

  const active = win.focused;

  const onTitlePointerDown = (e: React.PointerEvent) => {
    // Ignore drags that start on the chrome boxes.
    if ((e.target as HTMLElement).closest("[data-no-drag]")) return;
    onFocus();
    dragRef.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onTitlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const x = e.clientX - dragRef.current.dx;
    const y = Math.max(MENU_BAR_H, e.clientY - dragRef.current.dy);
    onMove(x, y);
  };

  const endTitleDrag = (e: React.PointerEvent) => {
    dragRef.current = null;
    if ((e.currentTarget as HTMLElement).hasPointerCapture?.(e.pointerId)) {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    }
  };

  const startResize = (dir: Dir) => (e: React.PointerEvent) => {
    e.stopPropagation();
    onFocus();
    resizeRef.current = { dir, sx: e.clientX, sy: e.clientY, x: win.x, y: win.y, w: win.w, h: win.h };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onResizeMove = (e: React.PointerEvent) => {
    const r = resizeRef.current;
    if (!r) return;
    const dx = e.clientX - r.sx;
    const dy = e.clientY - r.sy;
    let { x: nx, y: ny, w: nw, h: nh } = r;
    if (r.dir.includes("e")) nw = Math.max(MIN_W, r.w + dx);
    if (r.dir.includes("s")) nh = Math.max(MIN_H, r.h + dy);
    if (r.dir.includes("w")) {
      nw = Math.max(MIN_W, r.w - dx);
      nx = r.x + (r.w - nw);
    }
    if (r.dir.includes("n")) {
      nh = Math.max(MIN_H, r.h - dy);
      ny = Math.max(MENU_BAR_H, r.y + (r.h - nh));
    }
    onSetRect({ x: nx, y: ny, w: nw, h: nh });
  };

  const endResize = (e: React.PointerEvent) => {
    resizeRef.current = null;
    if ((e.currentTarget as HTMLElement).hasPointerCapture?.(e.pointerId)) {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    }
  };

  const handle = (dir: Dir, className: string, cursor: string) => (
    <div
      onPointerDown={startResize(dir)}
      onPointerMove={onResizeMove}
      onPointerUp={endResize}
      onPointerCancel={endResize}
      className={`absolute ${className}`}
      style={{ cursor, touchAction: "none" }}
    />
  );

  return (
    <div
      role="dialog"
      aria-label={win.title}
      aria-modal={false}
      onPointerDown={onFocus}
      style={{
        position: "absolute",
        left: win.x,
        top: win.y,
        width: win.w,
        height: win.h,
        zIndex: win.z,
      }}
      className={`flex flex-col bg-bone text-ink border border-ink overflow-hidden ${
        active ? "shadow-[3px_3px_0_rgba(0,0,0,0.5)]" : "shadow-[2px_2px_0_rgba(0,0,0,0.3)]"
      }`}
    >
      {/* Title bar */}
      <div
        onPointerDown={onTitlePointerDown}
        onPointerMove={onTitlePointerMove}
        onPointerUp={endTitleDrag}
        onPointerCancel={endTitleDrag}
        onDoubleClick={onZoom}
        className="relative flex items-center h-[20px] shrink-0 border-b border-ink select-none cursor-default bg-bone"
      >
        {/* pinstripe fills the bar only when active */}
        {active && (
          <span
            aria-hidden="true"
            className="os-pinstripe pointer-events-none absolute inset-x-0 top-[3px] bottom-[3px]"
          />
        )}

        {/* Close box (top-left) - only the active window shows controls. */}
        <button
          data-no-drag
          aria-label="Close window"
          onClick={onClose}
          onPointerDown={(e) => e.stopPropagation()}
          className={`os-box relative z-10 ml-1.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center text-ink ${
            active ? "" : "invisible"
          }`}
        >
          <X size={10} strokeWidth={3} />
        </button>

        {/* Title notch */}
        <div className="relative z-10 mx-auto flex items-center px-2 bg-bone">
          <span
            className={`font-pixel text-[11px] leading-none whitespace-nowrap ${
              active ? "text-ink" : "text-ink/40"
            }`}
          >
            {win.title}
          </span>
        </div>

        {/* Zoom box (top-right): ↗ to enlarge, ↙ to contract when maximized */}
        <button
          data-no-drag
          aria-label={win.maximized ? "Restore window" : "Enlarge window"}
          onClick={onZoom}
          onPointerDown={(e) => e.stopPropagation()}
          className={`os-box relative z-10 mr-1.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center text-ink ${
            active ? "" : "invisible"
          }`}
        >
          {win.maximized ? (
            <ArrowDownLeft size={10} strokeWidth={3} />
          ) : (
            <ArrowUpRight size={10} strokeWidth={3} />
          )}
        </button>
      </div>

      {/* Body */}
      <div className="relative flex-1 min-h-0 overflow-auto bg-bone">{children}</div>

      {/* Resize handles - all edges + corners (like a real OS window) */}
      {handle("n", "top-0 inset-x-2 h-1.5 -mt-0.5", "ns-resize")}
      {handle("s", "bottom-0 inset-x-2 h-1.5 -mb-0.5", "ns-resize")}
      {handle("w", "left-0 inset-y-2 w-1.5 -ml-0.5", "ew-resize")}
      {handle("e", "right-0 inset-y-2 w-1.5 -mr-0.5", "ew-resize")}
      {handle("nw", "top-0 left-0 h-3 w-3 -mt-0.5 -ml-0.5", "nwse-resize")}
      {handle("ne", "top-0 right-0 h-3 w-3 -mt-0.5 -mr-0.5", "nesw-resize")}
      {handle("sw", "bottom-0 left-0 h-3 w-3 -mb-0.5 -ml-0.5", "nesw-resize")}
      {handle("se", "bottom-0 right-0 h-3 w-3 -mb-0.5 -mr-0.5", "nwse-resize")}

      {/* Grow-box ridge marker in the SE corner (visual cue) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 border-l border-t border-ink/60 bg-bone"
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, var(--ink) 0 1px, transparent 1px 3px)",
        }}
      />
    </div>
  );
}
