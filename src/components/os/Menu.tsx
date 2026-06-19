"use client";

import type { ReactNode } from "react";

// ─────────────────────────────────────────────────────────────
// System 7 pull-down menu. Open/close state is owned by the parent
// MenuBar (only one menu open at a time; hovering switches when any is
// already open - the classic behavior). Bone panel, hard ink border,
// voltage highlight on the hovered item.
// ─────────────────────────────────────────────────────────────

export interface MenuItem {
  label?: string;
  onSelect?: () => void;
  disabled?: boolean;
  divider?: boolean;
}

interface MenuProps {
  label: ReactNode;
  items: MenuItem[];
  isOpen: boolean;
  anyOpen: boolean;
  onOpen: () => void;
  onHover: () => void;
  onClose: () => void;
}

export default function Menu({ label, items, isOpen, anyOpen, onOpen, onHover, onClose }: MenuProps) {
  return (
    <div className="relative">
      <button
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => (isOpen ? onClose() : onOpen())}
        onMouseEnter={() => anyOpen && onHover()}
        className={`px-2 h-[28px] leading-[28px] ${
          isOpen ? "bg-ink text-bone" : "text-ink hover:bg-ink/10"
        }`}
      >
        {label}
      </button>

      {isOpen && (
        <ul
          role="menu"
          className="absolute left-0 top-[28px] min-w-[190px] bg-bone border border-ink shadow-[3px_3px_0_rgba(0,0,0,0.5)] py-1 z-[1100]"
        >
          {items.map((item, i) =>
            item.divider ? (
              <li key={i} aria-hidden="true" className="my-1 border-t border-ink/25" />
            ) : (
              <li key={i} role="none">
                <button
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    onClose();
                    item.onSelect?.();
                  }}
                  className={`block w-full px-3 py-1 text-left text-[12px] whitespace-nowrap ${
                    item.disabled
                      ? "text-ink/30 cursor-default"
                      : "text-ink hover:bg-voltage"
                  }`}
                >
                  {item.label}
                </button>
              </li>
            )
          )}
        </ul>
      )}
    </div>
  );
}
