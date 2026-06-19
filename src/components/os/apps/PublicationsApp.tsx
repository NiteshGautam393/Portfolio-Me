"use client";

import { useContent } from "@/components/ContentProvider";

export default function PublicationsApp() {
  const { publications } = useContent();
  return (
    <div className="p-5 text-ink">
      <h1 className="font-display uppercase text-2xl leading-none mb-4">Publications</h1>
      <div>
        {publications.map((pub, i) => (
          <article
            key={i}
            className="grid grid-cols-[44px,1fr] gap-3 border-b border-ink/20 py-4 first:pt-0 last:border-b-0"
          >
            <span className="font-mono text-[12px] text-ink/55 pt-0.5">{pub.year}</span>
            <div>
              <h3 className="font-display uppercase text-[15px] leading-tight">{pub.title}</h3>
              <p className="mt-1 font-body text-[12px] text-ink/70">{pub.authors}</p>
              <p className="font-body text-[12px] italic text-ink/60">{pub.venue}</p>
              {pub.link && (
                <a
                  href={pub.link}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block font-mono text-[11px] text-ink underline hover:bg-voltage"
                >
                  Read paper ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
