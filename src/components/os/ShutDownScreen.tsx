"use client";

import { useEffect, useRef, useState } from "react";

// Shutdown flow:
//   1. prompt   - "It is now safe to turn off your computer." + [Power off]
//   2. sequence - the boot-off CRT log (decontainerizing, cleaning memory…)
//   3. off      - a single [Power on] button, no text → reloads (boots fresh)
// Reduced-motion skips the sequence animation.

const STEPS = [
  "Shutting down niteshOS…",
  "Saving session …",
  "Closing windows …",
  "Decontainerizing apps …",
  "Flushing caches …",
  "Cleaning memory …",
  "Unmounting volumes …",
];

export default function ShutDownScreen({ onPowerOn }: { onPowerOn: () => void }) {
  const [stage, setStage] = useState<"prompt" | "sequence" | "off">("prompt");
  const [count, setCount] = useState(0);
  const ranRef = useRef(false);

  // Drive the boot-off log once we enter the sequence stage.
  useEffect(() => {
    if (stage !== "sequence" || ranRef.current) return;
    ranRef.current = true;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setStage("off");
      return;
    }
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setCount(i);
      if (i >= STEPS.length) {
        clearInterval(id);
        window.setTimeout(() => setStage("off"), 600);
      }
    }, 360);
    return () => clearInterval(id);
  }, [stage]);

  return (
    <div className="fixed inset-0 z-[2500] flex items-center justify-center bg-black">
      <div className="crt-scanlines pointer-events-none absolute inset-0" aria-hidden="true" />

      {stage === "prompt" && (
        <div className="text-center">
          <p className="font-pixel text-[13px] leading-relaxed text-bone/80">
            It is now safe to turn off
            <br />
            your computer.
          </p>
          <button
            onClick={() => setStage("sequence")}
            className="mt-7 inline-flex items-center gap-2 border border-bone/40 px-4 py-2 font-pixel text-[12px] text-bone hover:bg-voltage hover:border-voltage hover:text-ink"
          >
            ⏻ Power off
          </button>
        </div>
      )}

      {stage === "sequence" && (
        <div className="w-full max-w-md px-6 font-mono text-[13px] leading-relaxed text-voltage crt-glow">
          {STEPS.slice(0, count).map((l, i) => (
            <div key={i} className="whitespace-pre">
              {l}
            </div>
          ))}
          <span className="animate-blink" aria-hidden="true">
            ▮
          </span>
        </div>
      )}

      {stage === "off" && (
        <button
          onClick={onPowerOn}
          className="relative inline-flex items-center gap-2 border border-bone/40 px-4 py-2 font-pixel text-[12px] text-bone hover:bg-voltage hover:border-voltage hover:text-ink"
        >
          ⏻ Power on
        </button>
      )}
    </div>
  );
}
