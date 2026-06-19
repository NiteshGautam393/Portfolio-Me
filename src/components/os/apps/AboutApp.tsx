"use client";

import { useContent } from "@/components/ContentProvider";

// Reuses live content; rendered ink-on-bone for the System 7 window.
// Mirrors the non-OS "About" copy.
const ABOUT_PARAGRAPHS = [
  "I like problems that sit between a research paper and a deployed product. Most of my days are spent training models that have to survive contact with real users, then tightening them until they hold up under load, edge cases, and the occasional bad input nobody planned for.",
  "Lately that has meant identity verification for banks, agentic workflows that talk to real systems, and uncertainty-aware vision research on the side. I also teach Analysis of Algorithms at Tribhuvan University, write about applied ML, and mentor students finding their footing in the field.",
];

export default function AboutApp() {
  const { profile, skills } = useContent();
  return (
    <div className="p-5 text-ink">
      <h1 className="font-display uppercase text-3xl leading-none">{profile.name}</h1>
      <p className="font-mono text-[12px] text-ink/60 mt-1">{profile.role}</p>

      <div className="mt-4 space-y-3 font-body text-[13px] leading-relaxed text-ink/85">
        <p>{profile.bio}</p>
        {ABOUT_PARAGRAPHS.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <p className="mt-5 font-pixel text-[11px] uppercase tracking-wide text-ink/50">
        Methods &amp; Tools
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {skills.map((s) => (
          <span
            key={s}
            className="border border-ink/35 px-1.5 py-0.5 font-mono text-[10px] text-ink/75"
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}
