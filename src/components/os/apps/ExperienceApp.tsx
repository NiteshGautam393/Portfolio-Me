"use client";

import { useContent } from "@/components/ContentProvider";

// Stacked ink-on-bone timeline (the dark TabbedTimeline doesn't suit a window).
export default function ExperienceApp() {
  const { experience } = useContent();
  return (
    <div className="p-5 text-ink">
      <h1 className="font-display uppercase text-2xl leading-none mb-4">Experience</h1>
      <div className="space-y-5">
        {experience.map((e, i) => (
          <article
            key={e.id}
            className={i > 0 ? "border-t border-ink/20 pt-5" : ""}
          >
            <h2 className="font-display uppercase text-lg leading-tight">
              {e.role}
              <span className="font-body normal-case text-ink/55"> at {e.company}</span>
            </h2>
            <p className="font-mono text-[11px] text-ink/55 mt-0.5">
              {e.dates} · {e.location}
            </p>
            <ul className="mt-2 space-y-1.5">
              {e.bullets.map((b, j) => (
                <li key={j} className="flex gap-2 font-body text-[12.5px] leading-relaxed text-ink/85">
                  <span aria-hidden="true" className="text-ink/40 select-none">-</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
