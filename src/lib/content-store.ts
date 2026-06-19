import "server-only";

import { promises as fs } from "fs";
import path from "path";
import {
  defaultContent,
  type SiteContent,
  type Project,
  type Publication,
  type Education,
  type Experience,
} from "@/data/content";

// ─────────────────────────────────────────────────────────────
// Server-side content store. The hardcoded values in data/content.ts are the
// typed defaults/seed; the live, editable content lives in data/content.json
// (committed + writable on the server). Reads merge the JSON over the defaults
// so missing/new keys always fall back — the original content can't be lost.
// Writes are validated and atomic. /nitesh/admin is the only writer.
// ─────────────────────────────────────────────────────────────

const STORE_PATH = path.join(process.cwd(), "data", "content.json");

// Objects merge key-wise; arrays and primitives are replaced wholesale by the
// override. Enough for our shape (no nested object-in-array merging needed).
function deepMerge<T>(base: T, override: unknown): T {
  if (
    base &&
    typeof base === "object" &&
    !Array.isArray(base) &&
    override &&
    typeof override === "object" &&
    !Array.isArray(override)
  ) {
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [k, v] of Object.entries(override as Record<string, unknown>)) {
      out[k] = k in (base as Record<string, unknown>)
        ? deepMerge((base as Record<string, unknown>)[k], v)
        : v;
    }
    return out as T;
  }
  // override of undefined keeps the base default
  return (override === undefined ? base : (override as T));
}

async function writeStore(content: SiteContent): Promise<void> {
  await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
  const tmp = `${STORE_PATH}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(content, null, 2) + "\n", "utf8");
  await fs.rename(tmp, STORE_PATH);
}

// Read the live content, merged over defaults. Auto-seeds content.json from the
// defaults on first run (or if it's missing/corrupt) so the file exists to
// commit and the site renders identically to the hardcoded version.
export async function getContent(): Promise<SiteContent> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return deepMerge(defaultContent, parsed);
  } catch {
    // Missing or unreadable/corrupt → seed from defaults and return them.
    try {
      await writeStore(defaultContent);
    } catch {
      // read-only fs: still serve defaults
    }
    return defaultContent;
  }
}

export async function saveContent(next: unknown): Promise<SiteContent> {
  const valid = validateContent(next);
  await writeStore(valid);
  return valid;
}

// Restore the original seed content.
export async function resetContent(): Promise<SiteContent> {
  await writeStore(defaultContent);
  return defaultContent;
}

// ── Validation ────────────────────────────────────────────────
// Lightweight, dependency-free. Throws Error on bad input → API returns 400.

class ValidationError extends Error {}

function str(v: unknown, where: string): string {
  if (typeof v !== "string") throw new ValidationError(`${where} must be a string`);
  return v;
}
function strOrNull(v: unknown, where: string): string | null {
  if (v === null) return null;
  if (typeof v !== "string") throw new ValidationError(`${where} must be a string or null`);
  return v;
}
function strArray(v: unknown, where: string): string[] {
  if (!Array.isArray(v)) throw new ValidationError(`${where} must be an array`);
  return v.map((x, i) => str(x, `${where}[${i}]`));
}
function obj(v: unknown, where: string): Record<string, unknown> {
  if (!v || typeof v !== "object" || Array.isArray(v)) {
    throw new ValidationError(`${where} must be an object`);
  }
  return v as Record<string, unknown>;
}
function arr(v: unknown, where: string): unknown[] {
  if (!Array.isArray(v)) throw new ValidationError(`${where} must be an array`);
  return v;
}

function project(v: unknown, where: string): Project {
  const o = obj(v, where);
  return {
    title: str(o.title, `${where}.title`),
    description: str(o.description, `${where}.description`),
    tags: strArray(o.tags, `${where}.tags`),
    github: strOrNull(o.github, `${where}.github`),
    demo: strOrNull(o.demo, `${where}.demo`),
  };
}

function publication(v: unknown, where: string): Publication {
  const o = obj(v, where);
  return {
    year: str(o.year, `${where}.year`),
    title: str(o.title, `${where}.title`),
    authors: str(o.authors, `${where}.authors`),
    venue: str(o.venue, `${where}.venue`),
    link: strOrNull(o.link, `${where}.link`),
  };
}

function education(v: unknown, where: string): Education {
  const o = obj(v, where);
  return {
    id: str(o.id, `${where}.id`),
    short: str(o.short, `${where}.short`),
    degree: str(o.degree, `${where}.degree`),
    institution: str(o.institution, `${where}.institution`),
    location: str(o.location, `${where}.location`),
    dates: str(o.dates, `${where}.dates`),
    details: strArray(o.details, `${where}.details`),
  };
}

function experience(v: unknown, where: string): Experience {
  const o = obj(v, where);
  return {
    id: str(o.id, `${where}.id`),
    short: str(o.short, `${where}.short`),
    role: str(o.role, `${where}.role`),
    company: str(o.company, `${where}.company`),
    location: str(o.location, `${where}.location`),
    dates: str(o.dates, `${where}.dates`),
    bullets: strArray(o.bullets, `${where}.bullets`),
  };
}

export function validateContent(input: unknown): SiteContent {
  const o = obj(input, "content");
  const profile = obj(o.profile, "profile");
  const socials = obj(o.socials, "socials");
  const academic = obj(o.academicContent, "academicContent");
  const industry = obj(o.industryContent, "industryContent");
  return {
    profile: {
      name: str(profile.name, "profile.name"),
      role: str(profile.role, "profile.role"),
      tagline: str(profile.tagline, "profile.tagline"),
      bio: str(profile.bio, "profile.bio"),
      email: str(profile.email, "profile.email"),
      photo: str(profile.photo, "profile.photo"),
      resumeUrl: str(profile.resumeUrl, "profile.resumeUrl"),
    },
    socials: {
      github: str(socials.github, "socials.github"),
      linkedin: str(socials.linkedin, "socials.linkedin"),
      medium: str(socials.medium, "socials.medium"),
    },
    skills: strArray(o.skills, "skills"),
    education: arr(o.education, "education").map((e, i) => education(e, `education[${i}]`)),
    experience: arr(o.experience, "experience").map((e, i) => experience(e, `experience[${i}]`)),
    featuredProjects: arr(o.featuredProjects, "featuredProjects").map((p, i) =>
      project(p, `featuredProjects[${i}]`)
    ),
    otherProjects: arr(o.otherProjects, "otherProjects").map((p, i) =>
      project(p, `otherProjects[${i}]`)
    ),
    publications: arr(o.publications, "publications").map((p, i) =>
      publication(p, `publications[${i}]`)
    ),
    academicContent: { bio: str(academic.bio, "academicContent.bio") },
    industryContent: { bio: str(industry.bio, "industryContent.bio") },
  };
}
