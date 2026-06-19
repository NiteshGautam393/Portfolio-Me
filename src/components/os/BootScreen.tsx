"use client";

import { useEffect, useRef, useState } from "react";

// Skippable CRT boot sequence. Click / key / the final pause dismisses it.
// Under prefers-reduced-motion it never plays - it calls onDone immediately.

const LINES = [
  "niteshOS - System 22",
  "",
  "Booting…",
  "Checking memory … OK",
  "Loading extensions … OK",
  "Mounting volumes … OK",
  "",
  "Welcome to niteshOS",
];

export default function BootScreen({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(0);
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  };

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      finish();
      return;
    }
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setCount(i);
      if (i >= LINES.length) {
        clearInterval(id);
        window.setTimeout(finish, 750);
      }
    }, 320);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Skip boot sequence"
      onClick={finish}
      onKeyDown={finish}
      className="fixed inset-0 z-[2000] flex cursor-pointer items-center justify-center bg-black"
    >
      <div className="crt-scanlines pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="w-full max-w-md px-6 font-mono text-[13px] leading-relaxed text-voltage crt-glow">
        {LINES.slice(0, count).map((l, i) => (
          <div key={i} className="whitespace-pre">
            {l || " "}
          </div>
        ))}
        <span className="animate-blink" aria-hidden="true">
          ▮
        </span>
      </div>

      <p className="absolute inset-x-0 bottom-6 text-center font-pixel text-[11px] text-bone/40">
        click to skip
      </p>
    </div>
  );
}
