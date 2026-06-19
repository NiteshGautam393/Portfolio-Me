// Tiny retro blip generator (Web Audio). Off by default; the desktop
// flips `enabled` from the menu-bar sound toggle. Lazily creates one
// AudioContext on first use (after a user gesture, so autoplay policies
// are satisfied). All calls are no-ops when disabled or unsupported.

let enabled = false;
let ctx: AudioContext | null = null;

export function setSoundEnabled(v: boolean) {
  enabled = v;
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = ctx ?? new Ctor();
    return ctx;
  } catch {
    return null;
  }
}

function beep(freq: number, durMs: number, type: OscillatorType = "square", gain = 0.04) {
  if (!enabled) return;
  const ac = getCtx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.connect(g);
    g.connect(ac.destination);
    const t = ac.currentTime;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + durMs / 1000);
    osc.start(t);
    osc.stop(t + durMs / 1000);
  } catch {
    /* ignore */
  }
}

export const playOpen = () => beep(660, 90);
export const playClose = () => beep(320, 90);
export const playClick = () => beep(880, 30, "square", 0.025);
