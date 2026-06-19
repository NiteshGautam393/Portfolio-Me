"use client";

import { useContent } from "@/components/ContentProvider";

export default function EducationApp() {
  const { education } = useContent();
  return (
    <div className="p-5 text-ink">
      <h1 className="font-display uppercase text-2xl leading-none mb-4">Education</h1>
      <div className="space-y-5">
        {education.map((ed, i) => (
          <article key={ed.id} className={i > 0 ? "border-t border-ink/20 pt-5" : ""}>
            <h2 className="font-display uppercase text-lg leading-tight">
              {ed.degree.split(/(\s+)/).map((tok, k) =>
                /^in$/i.test(tok) ? (
                  <span key={k} className="text-[0.75em] align-baseline">
                    {tok}
                  </span>
                ) : (
                  <span key={k}>{tok}</span>
                )
              )}
            </h2>
            <p className="font-body text-[13px] text-ink/80 mt-0.5">{ed.institution}</p>
            <p className="font-mono text-[11px] text-ink/55 mt-0.5">
              {ed.dates} · {ed.location}
            </p>
            <ul className="mt-2 space-y-1.5">
              {ed.details.map((d, j) => (
                <li key={j} className="font-body text-[12.5px] leading-relaxed text-ink/85">
                  {d}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
