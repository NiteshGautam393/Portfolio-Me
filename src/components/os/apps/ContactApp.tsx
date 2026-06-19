"use client";

import { ArrowUpRight, Github, Linkedin, Mail } from "lucide-react";
import { useContent } from "@/components/ContentProvider";
import { useOS } from "../os-context";

const HEADLINE = "Let’s build something";
const BLURB =
  "I’m always open to talking about applied ML, research collaboration, or building production systems. The fastest way to reach me is email - I read everything.";

const linkClass =
  "inline-flex items-center gap-1.5 border border-ink px-2.5 py-1 font-pixel text-[11px] text-ink hover:bg-voltage";

export default function ContactApp() {
  const { profile, socials } = useContent();
  const { openApp } = useOS();
  const mailto = `mailto:${profile.email}`;

  return (
    <div className="p-5 text-ink">
      <p className="font-pixel text-[11px] uppercase tracking-wide text-ink/50">Get in touch</p>
      <h1 className="mt-1 font-display uppercase text-2xl leading-tight">{HEADLINE}</h1>
      <p className="mt-3 font-body text-[13px] leading-relaxed text-ink/80">{BLURB}</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {/* Email - opens the mail client, no external-tab arrow */}
        <a href={mailto} className={linkClass}>
          <Mail size={13} /> Email
        </a>

        {/* External links - new tab, marked with a ↗ */}
        <a href={socials.github} target="_blank" rel="noreferrer" className={linkClass}>
          <Github size={13} /> GitHub <ArrowUpRight size={12} className="text-ink/60" />
        </a>
        <a href={socials.linkedin} target="_blank" rel="noreferrer" className={linkClass}>
          <Linkedin size={13} /> LinkedIn <ArrowUpRight size={12} className="text-ink/60" />
        </a>
        <a href={socials.medium} target="_blank" rel="noreferrer" className={linkClass}>
          <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
            <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
          </svg>
          Medium <ArrowUpRight size={12} className="text-ink/60" />
        </a>

        {/* CV - opens the Résumé window in the OS (not a new tab) */}
        {profile.resumeUrl && (
          <button onClick={() => openApp("resume")} className={linkClass}>
            CV
          </button>
        )}
      </div>
    </div>
  );
}
