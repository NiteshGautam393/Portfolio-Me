"use client";

import { useContent } from "@/components/ContentProvider";

function ProjectCard({
  title,
  description,
  tags,
}: {
  title: string;
  description: string;
  tags: string[];
}) {
  return (
    <article className="border border-ink/25 p-3">
      <h3 className="font-display uppercase text-[15px] leading-tight">{title}</h3>
      <p className="mt-1.5 font-body text-[12.5px] leading-relaxed text-ink/80">
        {description}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {tags.map((t) => (
          <span key={t} className="border border-ink/30 px-1.5 py-0.5 font-mono text-[10px] text-ink/70">
            {t}
          </span>
        ))}
      </div>
    </article>
  );
}

export default function ProjectsApp() {
  const { featuredProjects, otherProjects } = useContent();
  return (
    <div className="p-5 text-ink">
      <h1 className="font-display uppercase text-2xl leading-none mb-4">Projects</h1>

      <div className="space-y-3">
        {featuredProjects.map((p) => (
          <ProjectCard key={p.title} title={p.title} description={p.description} tags={p.tags} />
        ))}
      </div>

      {otherProjects.length > 0 && (
        <>
          <p className="mt-6 mb-2 font-pixel text-[11px] uppercase tracking-wide text-ink/50">
            Side Projects
          </p>
          <div className="space-y-3">
            {otherProjects.map((p) => (
              <ProjectCard key={p.title} title={p.title} description={p.description} tags={p.tags} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
