"use client";

import { useEffect, useState } from "react";
import { LogOut, RotateCcw, Save } from "lucide-react";
import type {
  SiteContent,
  Education,
  Experience,
  Project,
  Publication,
} from "@/data/content";
import {
  RowList,
  StringList,
  TextArea,
  TextField,
  UploadField,
  fromNull,
  toNull,
} from "./editors";

type Tab =
  | "profile"
  | "socials"
  | "skills"
  | "education"
  | "experience"
  | "projects"
  | "publications"
  | "bios";

const TABS: { id: Tab; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "socials", label: "Socials" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "publications", label: "Publications" },
  { id: "bios", label: "Bios" },
];

const blankEducation = (): Education => ({
  id: "",
  short: "",
  degree: "",
  institution: "",
  location: "",
  dates: "",
  details: [],
});
const blankExperience = (): Experience => ({
  id: "",
  short: "",
  role: "",
  company: "",
  location: "",
  dates: "",
  bullets: [],
});
const blankProject = (): Project => ({ title: "", description: "", tags: [], github: null, demo: null });
const blankPublication = (): Publication => ({ year: "", title: "", authors: "", venue: "", link: null });

export default function AdminDashboard() {
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [tab, setTab] = useState<Tab>("profile");
  const [status, setStatus] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/nitesh/admin/api/content")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Failed to load content"))))
      .then(setDraft)
      .catch((e) => setStatus({ kind: "err", msg: e.message }));
  }, []);

  // Patch a top-level section immutably.
  function patch<K extends keyof SiteContent>(key: K, value: SiteContent[K]) {
    setDraft((d) => (d ? { ...d, [key]: value } : d));
  }

  async function save() {
    if (!draft) return;
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/nitesh/admin/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Save failed");
      setDraft(data);
      setStatus({ kind: "ok", msg: "Saved. The live site now reflects these changes." });
    } catch (e) {
      setStatus({ kind: "err", msg: e instanceof Error ? e.message : "Save failed" });
    } finally {
      setSaving(false);
    }
  }

  async function reset() {
    if (!confirm("Restore the original content? This overwrites all current edits.")) return;
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/nitesh/admin/api/reset", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Reset failed");
      setDraft(data);
      setStatus({ kind: "ok", msg: "Restored to the original content." });
    } catch (e) {
      setStatus({ kind: "err", msg: e instanceof Error ? e.message : "Reset failed" });
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    await fetch("/nitesh/admin/api/logout", { method: "POST" });
    window.location.reload();
  }

  if (!draft) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-ink text-bone">
        <p className="font-mono text-[13px] text-bone/50">
          {status?.kind === "err" ? status.msg : "Loading…"}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-ink text-bone">
      {/* top bar */}
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-bone/15 bg-ink/95 px-5 py-3 backdrop-blur-md">
        <h1 className="font-display text-lg uppercase tracking-tight">
          niteshOS · Admin
        </h1>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={reset}
            disabled={saving}
            className="inline-flex items-center gap-1.5 border border-bone/25 px-3 py-1.5 font-mono text-[12px] text-bone/80 hover:border-red-400 hover:text-red-400 disabled:opacity-40"
          >
            <RotateCcw size={13} /> Reset to original
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-voltage px-4 py-1.5 font-mono text-[12px] font-semibold uppercase tracking-wide text-ink disabled:opacity-40"
          >
            <Save size={13} /> {saving ? "Saving…" : "Save"}
          </button>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 border border-bone/25 px-3 py-1.5 font-mono text-[12px] text-bone/80 hover:border-voltage hover:text-voltage"
          >
            <LogOut size={13} /> Logout
          </button>
        </div>
      </header>

      {status && (
        <div
          className={`px-5 py-2.5 font-mono text-[12px] ${
            status.kind === "ok" ? "bg-voltage/15 text-voltage" : "bg-red-500/15 text-red-300"
          }`}
        >
          {status.msg}
        </div>
      )}

      <div className="mx-auto grid max-w-5xl gap-6 px-5 py-6 md:grid-cols-[160px_1fr]">
        {/* tabs */}
        <nav className="flex flex-wrap gap-1.5 md:flex-col">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`border px-3 py-2 text-left font-mono text-[12px] uppercase tracking-wide ${
                tab === t.id
                  ? "border-voltage bg-voltage/10 text-voltage"
                  : "border-bone/15 text-bone/65 hover:border-bone/40"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* panel */}
        <section className="space-y-5">
          {tab === "profile" && (
            <>
              <TextField label="Name" value={draft.profile.name} onChange={(v) => patch("profile", { ...draft.profile, name: v })} />
              <TextField label="Role" value={draft.profile.role} onChange={(v) => patch("profile", { ...draft.profile, role: v })} />
              <TextField label="Tagline" value={draft.profile.tagline} onChange={(v) => patch("profile", { ...draft.profile, tagline: v })} />
              <TextArea label="Bio" rows={6} value={draft.profile.bio} onChange={(v) => patch("profile", { ...draft.profile, bio: v })} />
              <TextField label="Email" value={draft.profile.email} onChange={(v) => patch("profile", { ...draft.profile, email: v })} />
              <UploadField label="Photo" accept="image/png,image/jpeg,image/webp" value={draft.profile.photo} onChange={(v) => patch("profile", { ...draft.profile, photo: v })} />
              <UploadField label="Résumé (PDF)" accept="application/pdf" value={draft.profile.resumeUrl} onChange={(v) => patch("profile", { ...draft.profile, resumeUrl: v })} />
            </>
          )}

          {tab === "socials" && (
            <>
              <TextField label="GitHub" value={draft.socials.github} onChange={(v) => patch("socials", { ...draft.socials, github: v })} />
              <TextField label="LinkedIn" value={draft.socials.linkedin} onChange={(v) => patch("socials", { ...draft.socials, linkedin: v })} />
              <TextField label="Medium" value={draft.socials.medium} onChange={(v) => patch("socials", { ...draft.socials, medium: v })} />
            </>
          )}

          {tab === "skills" && (
            <StringList label="Skills" values={draft.skills} onChange={(v) => patch("skills", v)} />
          )}

          {tab === "education" && (
            <RowList<Education>
              label="Education"
              items={draft.education}
              blank={blankEducation}
              onChange={(v) => patch("education", v)}
              title={(e) => e.degree || e.id || "Entry"}
              renderRow={(e, update) => (
                <>
                  <TextField label="Degree" value={e.degree} onChange={(v) => update({ degree: v })} />
                  <TextField label="Institution" value={e.institution} onChange={(v) => update({ institution: v })} />
                  <div className="grid gap-3 md:grid-cols-2">
                    <TextField label="Dates" value={e.dates} onChange={(v) => update({ dates: v })} />
                    <TextField label="Location" value={e.location} onChange={(v) => update({ location: v })} />
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <TextField label="ID (slug)" value={e.id} onChange={(v) => update({ id: v })} />
                    <TextField label="Short label" value={e.short} onChange={(v) => update({ short: v })} />
                  </div>
                  <StringList label="Details" values={e.details} onChange={(v) => update({ details: v })} />
                </>
              )}
            />
          )}

          {tab === "experience" && (
            <RowList<Experience>
              label="Experience"
              items={draft.experience}
              blank={blankExperience}
              onChange={(v) => patch("experience", v)}
              title={(e) => e.role || e.id || "Entry"}
              renderRow={(e, update) => (
                <>
                  <TextField label="Role" value={e.role} onChange={(v) => update({ role: v })} />
                  <TextField label="Company" value={e.company} onChange={(v) => update({ company: v })} />
                  <div className="grid gap-3 md:grid-cols-2">
                    <TextField label="Dates" value={e.dates} onChange={(v) => update({ dates: v })} />
                    <TextField label="Location" value={e.location} onChange={(v) => update({ location: v })} />
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <TextField label="ID (slug)" value={e.id} onChange={(v) => update({ id: v })} />
                    <TextField label="Short label" value={e.short} onChange={(v) => update({ short: v })} />
                  </div>
                  <StringList label="Bullets" values={e.bullets} onChange={(v) => update({ bullets: v })} />
                </>
              )}
            />
          )}

          {tab === "projects" && (
            <>
              <RowList<Project>
                label="Featured projects"
                items={draft.featuredProjects}
                blank={blankProject}
                onChange={(v) => patch("featuredProjects", v)}
                title={(p) => p.title || "Project"}
                renderRow={projectRow}
              />
              <RowList<Project>
                label="Other projects"
                items={draft.otherProjects}
                blank={blankProject}
                onChange={(v) => patch("otherProjects", v)}
                title={(p) => p.title || "Project"}
                renderRow={projectRow}
              />
            </>
          )}

          {tab === "publications" && (
            <RowList<Publication>
              label="Publications"
              items={draft.publications}
              blank={blankPublication}
              onChange={(v) => patch("publications", v)}
              title={(p) => p.title || "Publication"}
              renderRow={(p, update) => (
                <>
                  <div className="grid gap-3 md:grid-cols-[120px_1fr]">
                    <TextField label="Year" value={p.year} onChange={(v) => update({ year: v })} />
                    <TextField label="Title" value={p.title} onChange={(v) => update({ title: v })} />
                  </div>
                  <TextField label="Authors" value={p.authors} onChange={(v) => update({ authors: v })} />
                  <TextField label="Venue" value={p.venue} onChange={(v) => update({ venue: v })} />
                  <TextField label="Link (optional)" value={fromNull(p.link)} onChange={(v) => update({ link: toNull(v) })} />
                </>
              )}
            />
          )}

          {tab === "bios" && (
            <>
              <TextArea label="Academic bio" rows={7} value={draft.academicContent.bio} onChange={(v) => patch("academicContent", { bio: v })} />
              <TextArea label="Industry bio" rows={7} value={draft.industryContent.bio} onChange={(v) => patch("industryContent", { bio: v })} />
            </>
          )}
        </section>
      </div>
    </main>
  );
}

// Shared row renderer for both project lists.
function projectRow(p: Project, update: (patch: Partial<Project>) => void) {
  return (
    <>
      <TextField label="Title" value={p.title} onChange={(v) => update({ title: v })} />
      <TextArea label="Description" value={p.description} onChange={(v) => update({ description: v })} />
      <StringList label="Tags" values={p.tags} onChange={(v) => update({ tags: v })} />
      <div className="grid gap-3 md:grid-cols-2">
        <TextField label="GitHub (optional)" value={fromNull(p.github)} onChange={(v) => update({ github: toNull(v) })} />
        <TextField label="Demo (optional)" value={fromNull(p.demo)} onChange={(v) => update({ demo: toNull(v) })} />
      </div>
    </>
  );
}
