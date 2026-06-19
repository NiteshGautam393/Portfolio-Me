"use client";

import { useEffect, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  type Variants,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
  PenLine,
} from "lucide-react";
import { useContent } from "@/components/ContentProvider";
import { pathForSurface } from "./routing";
import { goToSection, useInitialSectionScroll, useReadingScrollSpy } from "./reading-nav";

// Intercept an in-page section link: smooth-scroll + rewrite the path instead
// of letting the browser navigate / jump.
function onSectionClick(id: string) {
  return (e: React.MouseEvent) => {
    e.preventDefault();
    goToSection(id);
  };
}

// ─────────────────────────────────────────────────────────────
// The "Portfolio" reading surface - a polished, dark editorial site
// (distinct from the OS). It is also the SSR / no-JS / mobile / crawler
// fallback, so every word is in the markup at first paint; the motion
// is layered on as a progressive enhancement and never hides content
// from a no-JS visitor (entrance reveals only run after hydration and
// only on below-the-fold sections).
//
// Tokens stay on-brand: ink ground, bone text, voltage accent earned on
// interaction. Scoped CSS lives under .rv- in globals.css.
// ─────────────────────────────────────────────────────────────

const NAV = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Work" },
  { id: "research", label: "Research" },
  { id: "contact", label: "Contact" },
] as const;

/* ── Scroll progress bar ─────────────────────────────────────── */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[80] h-[3px] origin-left bg-voltage"
      aria-hidden="true"
    />
  );
}

/* ── Sticky nav ──────────────────────────────────────────────── */
function Nav({ onBack, urlSync }: { onBack?: () => void; urlSync: boolean }) {
  const { profile } = useContent();
  // Tracks the section in view (for the underline) and keeps the URL in sync.
  const active = useReadingScrollSpy(urlSync);
  return (
    <header className="sticky top-0 z-[70] border-b border-bone/10 bg-ink/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-3">
        {onBack ? (
          <button
            onClick={onBack}
            className="group inline-flex items-center gap-1.5 font-mono text-[12px] text-bone/60 hover:text-voltage"
            aria-label="Back to the chooser"
          >
            <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
            niteshOS
          </button>
        ) : (
          <a
            href={pathForSurface("reading")}
            onClick={onSectionClick("top")}
            className="font-display text-lg uppercase tracking-tight"
          >
            NG<span className="text-voltage">.</span>
          </a>
        )}

        <div className="ml-auto hidden items-center gap-6 md:flex">
          {NAV.map(({ id, label }) => (
            <a
              key={id}
              href={pathForSurface("reading", id)}
              onClick={onSectionClick(id)}
              className={`relative font-mono text-[13px] transition-colors hover:text-bone ${
                active === id ? "text-bone" : "text-bone/50"
              }`}
            >
              {label}
              {active === id && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute -bottom-1 left-0 h-px w-full bg-voltage"
                />
              )}
            </a>
          ))}
        </div>

        {profile.resumeUrl && (
          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="ml-auto inline-flex items-center gap-1.5 border border-bone/25 px-3 py-1.5 font-mono text-[12px] text-bone/80 transition-colors hover:border-voltage hover:bg-voltage hover:text-ink md:ml-0"
          >
            <FileText size={13} /> Résumé
          </a>
        )}
      </nav>
    </header>
  );
}

/* ── Reveal-on-scroll (safe for no-JS / reduced-motion) ──────── */
function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const [mounted, setMounted] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => setMounted(true), []);

  // Until hydrated (and for reduced-motion) render fully visible.
  if (!mounted || reduce) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={{ duration: 0.6, ease: [0.22, 0.61, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

/* ── Section heading: index / label / big title ──────────────── */
function SectionHeading({ index, label, title }: { index: string; label: string; title: string }) {
  return (
    <div className="mb-10">
      <div className="flex items-center gap-3">
        <span className="font-mono text-[13px] text-voltage">{index}</span>
        <span className="h-px w-8 bg-bone/30" />
        <span className="font-mono text-[12px] uppercase tracking-[0.2em] text-bone/50">{label}</span>
      </div>
      <h2 className="mt-3 font-display text-4xl uppercase leading-[0.95] md:text-6xl">{title}</h2>
    </div>
  );
}

const sectionCls = "mx-auto max-w-6xl scroll-mt-24 px-6 py-20 md:py-28";

const heroChild: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function ReadingView({
  onBack,
  urlSync = true,
  initialSection = null,
}: {
  onBack?: () => void;
  urlSync?: boolean;
  initialSection?: string | null;
}) {
  const { profile, socials, skills, education, experience, featuredProjects, publications } =
    useContent();
  const reduce = useReducedMotion();
  // Deep link like /portfolio/experience → jump to that section on mount.
  useInitialSectionScroll(initialSection);
  // Roles still ongoing (Nitesh currently holds more than one).
  const currentRoles = experience.filter((e) => /present/i.test(e.dates));
  const heroAnim = reduce
    ? {}
    : {
        initial: "hidden" as const,
        animate: "show" as const,
        transition: { staggerChildren: 0.08, delayChildren: 0.05 },
      };

  return (
    <div className="rv-justify relative min-h-screen overflow-clip bg-ink text-bone">
      <ScrollProgress />
      <Nav onBack={onBack} urlSync={urlSync} />

      {/* ── HERO ───────────────────────────────────────────── */}
      <section id="top" className="relative">
        {/* glow accents */}
        <div
          className="rv-glow pointer-events-none absolute -left-24 top-10 h-72 w-72"
          style={{ ["--c" as string]: "rgba(228,255,26,0.14)" }}
          aria-hidden="true"
        />
        <div
          className="rv-glow pointer-events-none absolute right-0 top-40 h-80 w-80"
          style={{ ["--c" as string]: "rgba(155,125,255,0.12)" }}
          aria-hidden="true"
        />
        <div className="rv-grid pointer-events-none absolute inset-0" aria-hidden="true" />

        <motion.div
          className="relative mx-auto grid max-w-6xl gap-12 px-6 pb-16 pt-20 md:grid-cols-[1.4fr_1fr] md:pt-28"
          {...heroAnim}
        >
          {/* Left: name + pitch */}
          <div>
            <motion.div
              variants={heroChild}
              className="inline-flex items-center gap-2 border border-bone/20 px-3 py-1 font-mono text-[12px] text-bone/70"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-voltage opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-voltage" />
              </span>
              Open to research & engineering collaborations
            </motion.div>

            <motion.h1
              variants={heroChild}
              className="mt-6 font-display text-[clamp(3rem,9vw,7rem)] uppercase leading-[0.86]"
            >
              Nitesh
              <br />
              Gautam
            </motion.h1>

            <motion.p
              variants={heroChild}
              className="mt-6 max-w-[54ch] text-justify font-body text-[17px] leading-[1.7] text-bone/75"
            >
              {profile.bio}
            </motion.p>

            <motion.div variants={heroChild} className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-2 bg-voltage px-5 py-3 font-mono text-[13px] font-semibold uppercase tracking-wide text-ink transition-transform hover:-translate-y-0.5"
              >
                <Mail size={15} /> Get in touch
              </a>
              <a
                href={pathForSurface("reading", "projects")}
                onClick={onSectionClick("projects")}
                className="inline-flex items-center gap-2 border border-bone/25 px-5 py-3 font-mono text-[13px] uppercase tracking-wide text-bone/85 transition-colors hover:border-bone hover:text-bone"
              >
                View work <ArrowUpRight size={15} />
              </a>
            </motion.div>

            <motion.div variants={heroChild} className="mt-6 flex items-center gap-4 text-bone/55">
              <a href={socials.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="hover:text-voltage">
                <Github size={19} />
              </a>
              <a href={socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="hover:text-voltage">
                <Linkedin size={19} />
              </a>
              <a href={socials.medium} target="_blank" rel="noreferrer" aria-label="Medium" className="hover:text-voltage">
                <PenLine size={19} />
              </a>
            </motion.div>
          </div>

          {/* Right: "currently" card */}
          <motion.aside
            variants={heroChild}
            className="self-start border border-bone/15 bg-bone/[0.03] p-6"
          >
            <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-bone/45">Currently</p>
            <ul className="mt-3 space-y-4">
              {currentRoles.map((e) => (
                <li key={e.id}>
                  <p className="font-display text-lg uppercase leading-tight">{e.role}</p>
                  <p className="mt-0.5 font-mono text-[12px] text-bone/60">{e.company}</p>
                </li>
              ))}
            </ul>
            <div className="mt-5 space-y-3 font-mono text-[13px] text-bone/70">
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-voltage" /> Kathmandu, Nepal
              </div>
              <div className="border-t border-bone/10 pt-3">
                <span className="text-bone/45">Focus</span>
                <p className="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-bone">
                  {["Computer Vision", "NLP", "Multi-Agent AI", "Algorithm Analysis"].map((f, i) => (
                    <span key={f} className="flex gap-x-2">
                      {i > 0 && <span className="text-bone/30">·</span>}
                      <span className="whitespace-nowrap">{f}</span>
                    </span>
                  ))}
                </p>
              </div>
            </div>
          </motion.aside>
        </motion.div>

        {/* Skill marquee */}
        <div className="rv-marquee relative overflow-hidden border-y border-bone/10 py-4">
          <div className="rv-marquee-track gap-10">
            {[...skills, ...skills].map((s, i) => (
              <span key={i} className="flex items-center gap-10 font-mono text-[13px] uppercase tracking-wide text-bone/45">
                {s}
                <span className="text-voltage/60">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT ──────────────────────────────────────────── */}
      <section id="about" className={sectionCls}>
        <SectionHeading index="01" label="About" title="The short version" />
        <Reveal className="grid gap-10 md:grid-cols-[1fr_1fr]">
          <div className="space-y-5 font-body text-[16px] leading-[1.8] text-bone/80">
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
          <div>
            <h3 className="font-mono text-[12px] uppercase tracking-[0.2em] text-bone/45">Methods &amp; Tools</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {skills.map((s) => (
                <li
                  key={s}
                  className="border border-bone/20 px-2.5 py-1 font-mono text-[12px] text-bone/75 transition-colors hover:border-voltage hover:text-voltage"
                >
                  {s}
                </li>
              ))}
            </ul>

            <h3 className="mt-8 font-mono text-[12px] uppercase tracking-[0.2em] text-bone/45">Education</h3>
            <div className="mt-4 space-y-4">
              {education.map((ed) => (
                <div key={ed.id} className="border-l-2 border-voltage/60 pl-4">
                  <p className="font-display text-lg uppercase leading-tight">{ed.degree}</p>
                  <p className="mt-0.5 font-body text-[14px] text-bone/70">{ed.institution}</p>
                  <p className="mt-0.5 font-mono text-[12px] text-bone/45">{ed.dates} · {ed.location}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── EXPERIENCE (timeline) ──────────────────────────── */}
      <section id="experience" className={sectionCls}>
        <SectionHeading index="02" label="Experience" title="Where I've built" />
        <div className="relative ml-2 border-l border-bone/15 pl-8 md:ml-4">
          {experience.map((e, i) => (
            <Reveal key={e.id} delay={i * 0.05} className="relative pb-14 last:pb-0">
              {/* node */}
              <span className="absolute -left-[37px] top-1.5 flex h-3.5 w-3.5 items-center justify-center">
                <span className="h-3.5 w-3.5 rounded-full border-2 border-voltage bg-ink" />
              </span>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-display text-2xl uppercase leading-tight">
                  {e.role}
                  <span className="font-body text-base normal-case text-voltage"> · {e.company}</span>
                </h3>
                <span className="font-mono text-[12px] text-bone/50">{e.dates}</span>
              </div>
              <p className="mt-1 font-mono text-[12px] text-bone/45">{e.location}</p>
              <ul className="mt-4 space-y-2.5">
                {e.bullets.map((b, j) => (
                  <li key={j} className="flex gap-3 font-body text-[15px] leading-[1.7] text-bone/75">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-voltage/70" />
                    <span className="rv-just max-w-[60ch]">{b}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── PROJECTS ───────────────────────────────────────── */}
      <section id="projects" className={sectionCls}>
        <SectionHeading index="03" label="Work" title="Selected projects" />
        <div className="grid gap-5 md:grid-cols-2">
          {featuredProjects.map((p, i) => (
            <Reveal key={p.title} delay={(i % 2) * 0.06}>
              <article className="group flex h-full flex-col border border-bone/15 bg-bone/[0.02] p-6 transition-all hover:-translate-y-1 hover:border-voltage">
                <span className="font-mono text-[13px] text-voltage">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 font-display text-xl uppercase leading-tight transition-colors group-hover:text-voltage">
                  {p.title}
                </h3>
                <p className="mt-3 flex-1 font-body text-[14.5px] leading-[1.7] text-bone/70">
                  {p.description}
                </p>
                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <li key={t} className="border border-bone/15 px-2 py-0.5 font-mono text-[11px] text-bone/55">
                      {t}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── RESEARCH / PUBLICATIONS ────────────────────────── */}
      <section id="research" className={sectionCls}>
        <SectionHeading index="04" label="Research" title="Publications" />
        <div className="border-t border-bone/15">
          {publications.map((pub, i) => (
            <Reveal key={i}>
              <article className="group grid gap-3 border-b border-bone/15 py-7 md:grid-cols-[auto_1fr] md:gap-8">
                <span className="font-display text-3xl uppercase leading-none text-bone/30 transition-colors group-hover:text-voltage md:text-4xl">
                  {pub.year}
                </span>
                <div>
                  <h3 className="max-w-[68ch] font-display text-lg uppercase leading-snug md:text-xl">
                    {pub.title}
                  </h3>
                  <p className="mt-2 font-body text-[14px] text-bone/70">{pub.authors}</p>
                  <p className="font-body text-[14px] italic text-bone/55">{pub.venue}</p>
                  {pub.link && (
                    <a
                      href={pub.link}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 font-mono text-[13px] text-voltage hover:underline"
                    >
                      Read paper <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── CONTACT ────────────────────────────────────────── */}
      <section id="contact" className={`${sectionCls} pb-12`}>
        <Reveal>
          <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-bone/45">05 - Contact</p>
          <h2 className="mt-4 font-display text-5xl uppercase leading-[0.95] md:text-8xl">
            Let&rsquo;s<br />
            <span className="text-voltage">build</span> something.
          </h2>
          <p className="mt-6 max-w-[58ch] font-body text-[16px] leading-[1.8] text-bone/75">
            I&rsquo;m always open to talking about applied ML, research collaboration, or building
            production systems. The fastest way to reach me is email - I read everything.
          </p>
          <a
            href={`mailto:${profile.email}`}
            className="group mt-8 inline-flex items-center gap-3 bg-voltage px-7 py-4 font-display text-xl uppercase text-ink transition-transform hover:-translate-y-0.5 md:text-2xl"
          >
            <Mail size={22} /> Email me
            <ArrowUpRight className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </a>
          <div className="mt-8 flex flex-wrap gap-5 font-mono text-[13px] text-bone/60">
            <a href={socials.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-voltage">
              <Github size={15} /> GitHub
            </a>
            <a href={socials.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-voltage">
              <Linkedin size={15} /> LinkedIn
            </a>
            <a href={socials.medium} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-voltage">
              <PenLine size={15} /> Medium
            </a>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-bone/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-8 font-mono text-[12px] text-bone/40">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>Kathmandu, Nepal</span>
        </div>
      </footer>
    </div>
  );
}
