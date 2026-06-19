"use client";

import { useCallback, useState } from "react";
import Desktop from "./Desktop";
import BootScreen from "./BootScreen";
import ShutDownScreen from "./ShutDownScreen";

// Power state for the desktop. Boot plays once per page load (module flag);
// Restart and Shut Down (from the ◆ menu) re-trigger it intentionally.
let bootedThisLoad = false;

export default function OSRoot({ onExit }: { onExit: () => void }) {
  const [phase, setPhase] = useState<"boot" | "ready" | "off">(
    bootedThisLoad ? "ready" : "boot"
  );

  const finishBoot = useCallback(() => {
    bootedThisLoad = true;
    setPhase("ready");
  }, []);

  const restart = useCallback(() => setPhase("boot"), []);
  const shutDown = useCallback(() => setPhase("off"), []);

  if (phase === "off") return <ShutDownScreen onPowerOn={() => window.location.reload()} />;
  if (phase === "boot") return <BootScreen onDone={finishBoot} />;
  return <Desktop onRestart={restart} onShutDown={shutDown} onExit={onExit} />;
}
