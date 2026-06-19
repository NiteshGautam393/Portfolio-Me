// niteshOS Help - quick guide for first-time visitors. Ink-on-bone.
const TIPS: [string, string][] = [
  ["Open an app", "Double-click a desktop icon, or use File ▸ Open."],
  ["Move & resize", "Drag a window's title bar to move it; drag any edge or corner to resize."],
  ["Window controls", "× (top-left) closes · ↗ (top-right) enlarges, ↙ restores."],
  ["Finder", "Browse my files. Switch Icon / List / Column views; click a file to preview it."],
  ["Terminal", "A real shell - type help. Try ls, cd projects, cat prixa.md, tree."],
  ["Sound", "On by default - click the speaker in the menu bar to mute."],
];

export default function HelpApp() {
  return (
    <div className="p-5 text-ink">
      <h1 className="font-display uppercase text-xl leading-none">niteshOS - Help</h1>
      <p className="mt-2 font-body text-[13px] text-ink/70">
        This site is a tiny operating system. Here's how to get around.
      </p>

      <dl className="mt-4 space-y-3">
        {TIPS.map(([t, d]) => (
          <div key={t}>
            <dt className="font-pixel text-[11px] uppercase tracking-wide text-ink">{t}</dt>
            <dd className="mt-0.5 font-body text-[13px] leading-relaxed text-ink/80">{d}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
