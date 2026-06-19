"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Volume2, VolumeX } from "lucide-react";
import Menu, { type MenuItem } from "./Menu";
import { fileMenuApps } from "@/lib/apps";

// ─────────────────────────────────────────────────────────────
// System 7 menu bar. Bone strip, hard ink underline. Apple/◆ menu,
// File menu (opens apps + window commands), authentic disabled Edit
// menu, Special menu, live clock + sound toggle. Menus generate from
// the app registry; only one menu is open at a time.
// ─────────────────────────────────────────────────────────────

interface MenuBarProps {
  soundOn: boolean;
  onToggleSound: () => void;
  onOpen: (id: string) => void;
  onAbout: () => void;
  onCloseAll: () => void;
  onRestart?: () => void;
  onShutDown?: () => void;
  onExit?: () => void;
  hasWindows: boolean;
  activeApp?: string | null;
}

function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000 * 30);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function MenuBar({
  soundOn,
  onToggleSound,
  onOpen,
  onAbout,
  onCloseAll,
  onRestart,
  onShutDown,
  onExit,
  hasWindows,
  activeApp,
}: MenuBarProps) {
  const now = useClock();
  const time = now ? now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "";

  // Which menu (by key) is open; null = none.
  const [openKey, setOpenKey] = useState<string | null>(null);

  // Click anywhere else closes the open menu.
  useEffect(() => {
    if (!openKey) return;
    const onDown = () => setOpenKey(null);
    // Defer so the opening click doesn't immediately close it.
    const id = setTimeout(() => window.addEventListener("pointerdown", onDown), 0);
    return () => {
      clearTimeout(id);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [openKey]);

  const appleItems: MenuItem[] = [
    { label: "About This Computer", onSelect: onAbout },
    { divider: true },
    { label: "Restart", onSelect: onRestart },
    { label: "Shut Down", onSelect: onShutDown },
  ];

  const fileItems: MenuItem[] = [
    ...fileMenuApps().map((a) => ({ label: `Open ${a.title}`, onSelect: () => onOpen(a.id) })),
    { divider: true },
    { label: "Close All Windows", onSelect: onCloseAll, disabled: !hasWindows },
  ];

  const windowItems: MenuItem[] = [
    { label: "Close All Windows", onSelect: onCloseAll, disabled: !hasWindows },
  ];

  const helpItems: MenuItem[] = [{ label: "How to use niteshOS", onSelect: () => onOpen("help") }];

  const menus: { key: string; label: React.ReactNode; items: MenuItem[] }[] = [
    {
      key: "apple",
      label: (
        <span className="flex items-center gap-1.5 font-bold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ng-logo.png" alt="" className="h-[15px] w-[15px] object-contain" />
          niteshOS
        </span>
      ),
      items: appleItems,
    },
    { key: "file", label: "File", items: fileItems },
    { key: "window", label: "Window", items: windowItems },
    { key: "help", label: "Help", items: helpItems },
  ];

  return (
    <div
      className="absolute inset-x-0 top-0 z-[1000] h-[28px] flex items-center bg-bone text-ink border-b border-ink select-none font-pixel text-[12px]"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {menus.map((m, i) => (
        <span key={m.key} className="flex items-center">
          <Menu
            label={m.label}
            items={m.items}
            isOpen={openKey === m.key}
            anyOpen={openKey !== null}
            onOpen={() => setOpenKey(m.key)}
            onHover={() => setOpenKey(m.key)}
            onClose={() => setOpenKey(null)}
          />
          {/* Active-app name right after the ◆ menu (System 7 style) */}
          {i === 0 && activeApp && <span className="px-2 font-bold">{activeApp}</span>}
        </span>
      ))}

      <div className="ml-auto flex items-center gap-3 pr-3">
        {onExit && (
          <button
            aria-label="Back to landing"
            title="Back to landing"
            onClick={onExit}
            className="flex items-center gap-1 font-bold text-ink/80 hover:text-ink"
          >
            <ArrowLeft size={15} strokeWidth={3} />
            Go Back
          </button>
        )}
        <button
          aria-label={soundOn ? "Mute" : "Unmute"}
          onClick={onToggleSound}
          className="flex items-center text-ink/80 hover:text-ink"
        >
          {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
        </button>
        <span className="tabular-nums">{time}</span>
      </div>
    </div>
  );
}
