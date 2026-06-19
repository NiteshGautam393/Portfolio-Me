"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Menu as MenuIcon,
  PenLine,
  X,
} from "lucide-react";
import { useContent } from "@/components/ContentProvider";
import { pathForSurface } from "./routing";
import { goToSection, useInitialSectionScroll, useReadingScrollSpy } from "./reading-nav";

// Intercept an in-page section link: smooth-scroll + rewrite the path.
function onSectionClick(id: string, after?: () => void) {
  return (e: React.MouseEvent) => {
    e.preventDefault();
    goToSection(id);
    after?.();
  };
}

// ─────────────────────────────────────────────────────────────
// Mobile-only reading surface. A separate, mobile-first build so the
// laptop ReadingView stays byte-for-byte unchanged. Single column,
// tap-friendly nav drawer, justified body copy, works in portrait and
// landscape. Only this surface ever loads on phones — no landing, no OS.
// ─────────────────────────────────────────────────────────────

const NAV = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Work" },
  { id: "research", label: "Research" },
  { id: "contact", label: "Contact" },
] as const;

const section = "scroll-mt-16 px-5 py-12";

function Heading({ index, label, title }: { index: string; label: string; title: string }) {
  return (
    <div className="mb-7">
      <div className="flex items-center gap-2">
        <span className="font-mono text-[12px] text-voltage">{index}</span>
        <span className="h-px w-6 bg-bone/30" />
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone/50">{label}</span>
      </div>
      <h2 className="mt-2 font-display text-3xl uppercase leading-[0.95]">{title}</h2>
    </div>
  );
}

export default function ReadingViewMobile({
  initialSection = null,
}: {
  initialSection?: string | null;
}) {
  const { profile, socials, skills, education, experience, featuredProjects, publications } =
    useContent();
  const [menuOpen, setMenuOpen] = useState(false);
  const currentRoles = experience.filter((e) => /present/i.test(e.dates));
  // Deep link like /portfolio/experience → jump to that section on mount, and
  // keep the path in sync with whatever section is scrolled into view.
  useInitialSectionScroll(initialSection);
  useReadingScrollSpy(true);

  return (
    <div className="rv-justify min-h-screen overflow-x-hidden bg-ink text-bone">
      {/* ── top bar ── */}
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-bone/10 bg-ink/90 px-5 py-3 backdrop-blur-md">
        <a
          href={pathForSurface("reading")}
          onClick={onSectionClick("top")}
          className="font-display text-lg uppercase tracking-tight"
        >
          NG<span className="text-voltage">.</span>
        </a>
        <div className="flex items-center gap-3">
          {profile.resumeUrl && (
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 border border-bone/25 px-3 py-1.5 font-mono text-[12px] text-bone/80"
            >
              <FileText size={13} /> CV
            </a>
          )}
          <button
            aria-label="Menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-8 w-8 items-center justify-center border border-bone/25 text-bone/80"
          >
            {menuOpen ? <X size={16} /> : <MenuIcon size={16} />}
          </button>
        </div>

        {/* dropdown nav */}
        {menuOpen && (
          <nav className="absolute inset-x-0 top-full border-b border-bone/10 bg-ink">
            {NAV.map(({ id, label }) => (
              <a
                key={id}
                href={pathForSurface("reading", id)}
                onClick={onSectionClick(id, () => setMenuOpen(false))}
                className="block border-t border-bone/10 px-5 py-3 font-mono text-[14px] text-bone/80"
              >
                {label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* ── hero ── */}
      <section id="top" className="px-5 pb-10 pt-10">
        <div className="flex items-end gap-3">
          <h1 className="font-display text-[clamp(2.75rem,13vw,4.5rem)] uppercase leading-[0.82]">
            Nitesh
            <br />
            Gautam
          </h1>
          {/* the portrait, bare, next to the name — square, bottom-aligned to
              the surname's base, height a touch taller than the name (no container) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/nitesh.png"
            alt="Nitesh Gautam"
            draggable={false}
            className="h-[clamp(5.2rem,24vw,8.5rem)] w-auto shrink-0 object-contain"
          />
        </div>

        <p className="mt-4 font-mono text-[12px] uppercase tracking-[0.15em] text-bone/55">
          {profile.role}
        </p>

        <div className="mt-4 inline-flex items-center gap-2 border border-bone/20 px-3 py-1 font-mono text-[11px] text-bone/70">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-voltage opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-voltage" />
          </span>
          Open to research &amp; engineering collaborations
        </div>

        <p className="mt-5 font-body text-[15px] leading-[1.7] text-bone/80">{profile.bio}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center gap-2 bg-voltage px-5 py-3 font-mono text-[13px] font-semibold uppercase tracking-wide text-ink"
          >
            <Mail size={15} /> Get in touch
          </a>
          <a
            href={pathForSurface("reading", "projects")}
            onClick={onSectionClick("projects")}
            className="inline-flex items-center gap-2 border border-bone/25 px-5 py-3 font-mono text-[13px] uppercase tracking-wide text-bone/85"
          >
            View work <ArrowUpRight size={15} />
          </a>
        </div>

        <div className="mt-5 flex items-center gap-5 text-bone/60">
          <a href={socials.github} target="_blank" rel="noreferrer" aria-label="GitHub">
            <Github size={20} />
          </a>
          <a href={socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <Linkedin size={20} />
          </a>
          <a href={socials.medium} target="_blank" rel="noreferrer" aria-label="Medium">
            <PenLine size={20} />
          </a>
        </div>

        {/* currently */}
        <div className="mt-7 border border-bone/15 bg-bone/[0.03] p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone/45">Currently</p>
          <ul className="mt-3 space-y-3">
            {currentRoles.map((e) => (
              <li key={e.id}>
                <p className="font-display text-base uppercase leading-tight">{e.role}</p>
                <p className="mt-0.5 font-mono text-[12px] text-bone/60">{e.company}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center gap-2 border-t border-bone/10 pt-3 font-mono text-[12px] text-bone/70">
            <MapPin size={14} className="text-voltage" /> Kathmandu, Nepal
          </div>
        </div>
      </section>

      {/* skill marquee */}
      <div className="rv-marquee overflow-hidden border-y border-bone/10 py-3">
        <div className="rv-marquee-track gap-8">
          {[...skills, ...skills].map((s, i) => (
            <span key={i} className="flex items-center gap-8 font-mono text-[12px] uppercase tracking-wide text-bone/45">
              {s}
              <span className="text-voltage/60">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── about ── */}
      <section id="about" className={section}>
        <Heading index="01" label="About" title="The short version" />
        <div className="space-y-4 font-body text-[15px] leading-[1.75] text-bone/80">
          <p>
            I like problems that sit between a research paper and a deployed product. Most of my
            days are spent training models that have to survive contact with real users, then
            tightening them until they hold up under load, edge cases, and the occasional bad
            input nobody planned for.
          </p>
          <p>
            Lately that has meant identity verification for banks, agentic workflows that talk to
            real systems, and uncertainty-aware vision research on the side. I also teach Analysis
            of Algorithms at Tribhuvan University, write about applied ML, and mentor students
            finding their footing in the field.
          </p>
        </div>

        <h3 className="mt-7 font-mono text-[11px] uppercase tracking-[0.2em] text-bone/45">Methods &amp; Tools</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {skills.map((s) => (
            <li key={s} className="border border-bone/20 px-2.5 py-1 font-mono text-[12px] text-bone/75">
              {s}
            </li>
          ))}
        </ul>

        <h3 className="mt-7 font-mono text-[11px] uppercase tracking-[0.2em] text-bone/45">Education</h3>
        <div className="mt-3 space-y-4">
          {education.map((ed) => (
            <div key={ed.id} className="border-l-2 border-voltage/60 pl-4">
              <p className="font-display text-base uppercase leading-tight">{ed.degree}</p>
              <p className="mt-0.5 font-body text-[13px] text-bone/70">{ed.institution}</p>
              <p className="mt-0.5 font-mono text-[11px] text-bone/45">{ed.dates} · {ed.location}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── experience ── */}
      <section id="experience" className={section}>
        <Heading index="02" label="Experience" title="Where I've built" />
        <div className="relative ml-1 border-l border-bone/15 pl-6">
          {experience.map((e) => (
            <div key={e.id} className="relative pb-10 last:pb-0">
              <span className="absolute -left-[29px] top-1.5 h-3 w-3 rounded-full border-2 border-voltage bg-ink" />
              <h3 className="font-display text-xl uppercase leading-tight">
                {e.role}
                <span className="font-body text-sm normal-case text-voltage"> · {e.company}</span>
              </h3>
              <p className="mt-0.5 font-mono text-[11px] text-bone/45">{e.dates} · {e.location}</p>
              <ul className="mt-3 space-y-2.5">
                {e.bullets.map((b, j) => (
                  <li key={j} className="flex gap-3 font-body text-[14px] leading-[1.7] text-bone/75">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-voltage/70" />
                    <span className="rv-just">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── projects ── */}
      <section id="projects" className={section}>
        <Heading index="03" label="Work" title="Selected projects" />
        <div className="space-y-4">
          {featuredProjects.map((p, i) => (
            <article key={p.title} className="border border-bone/15 bg-bone/[0.02] p-5">
              <span className="font-mono text-[12px] text-voltage">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 font-display text-lg uppercase leading-tight">{p.title}</h3>
              <p className="mt-2 font-body text-[14px] leading-[1.7] text-bone/70">{p.description}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <li key={t} className="border border-bone/15 px-2 py-0.5 font-mono text-[11px] text-bone/55">
                    {t}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* ── research ── */}
      <section id="research" className={section}>
        <Heading index="04" label="Research" title="Publications" />
        <div className="border-t border-bone/15">
          {publications.map((pub, i) => (
            <article key={i} className="border-b border-bone/15 py-6">
              <span className="font-display text-2xl uppercase leading-none text-bone/30">{pub.year}</span>
              <h3 className="mt-2 font-display text-base uppercase leading-snug">{pub.title}</h3>
              <p className="mt-2 font-body text-[13px] text-bone/70">{pub.authors}</p>
              <p className="font-body text-[13px] italic text-bone/55">{pub.venue}</p>
              {pub.link && (
                <a
                  href={pub.link}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 font-mono text-[13px] text-voltage"
                >
                  Read paper <ArrowUpRight size={14} />
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* ── contact ── */}
      <section id="contact" className={section}>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone/45">05 - Contact</p>
        <h2 className="mt-3 font-display text-5xl uppercase leading-[0.95]">
          Let&rsquo;s<br />
          <span className="text-voltage">build</span> something.
        </h2>
        <p className="mt-5 font-body text-[15px] leading-[1.75] text-bone/75">
          I&rsquo;m always open to talking about applied ML, research collaboration, or building
          production systems. The fastest way to reach me is email - I read everything.
        </p>
        <a
          href={`mailto:${profile.email}`}
          className="mt-6 inline-flex items-center gap-2 bg-voltage px-6 py-4 font-display text-xl uppercase text-ink"
        >
          <Mail size={20} /> Email me <ArrowUpRight size={18} />
        </a>
        <div className="mt-6 flex flex-wrap gap-5 font-mono text-[13px] text-bone/60">
          <a href={socials.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5">
            <Github size={15} /> GitHub
          </a>
          <a href={socials.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5">
            <Linkedin size={15} /> LinkedIn
          </a>
          <a href={socials.medium} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5">
            <PenLine size={15} /> Medium
          </a>
        </div>
      </section>

      <footer className="border-t border-bone/10 px-5 py-7 font-mono text-[12px] text-bone/40">
        © {new Date().getFullYear()} {profile.name} · Kathmandu, Nepal
      </footer>
    </div>
  );
}
