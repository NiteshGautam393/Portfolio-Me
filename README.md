# niteshOS — Nitesh Gautam's portfolio

A Next.js 14 (App Router) portfolio with three surfaces, all driven by the URL:

- `/` — landing chooser
- `/portfolio` — the reading ("magazine") site (`/portfolio/<section>` deep-links a section)
- `/portfolio-os` — the desktop‑OS experience

Stack: **Next.js 14 · React 18 · TypeScript · Tailwind CSS · Framer Motion**.

---

## Develop

```bash
npm install
cp .env.example .env.local   # fill in the admin vars below
npm run dev                  # http://localhost:3000
```

> On WSL with the repo on a Windows mount, run with `WATCHPACK_POLLING=true npm run dev` so hot reload works.

## Deploy (GitHub Pages — static)

The live site is a **static export** hosted on GitHub Pages at
`www.niteshgautam.com.np`. Pushing to `main` triggers `.github/workflows/deploy.yml`,
which builds the export and publishes it — no server to manage.

One-time GitHub setup: **Settings → Pages → Build and deployment → Source = "GitHub
Actions"**. `public/CNAME` keeps the custom domain; `public/.nojekyll` lets the
`_next/` assets through.

Build the static site locally (what CI does):

```bash
STATIC_EXPORT=true npm run build   # outputs ./out
```

---

## Content & admin (local editing → push)

Because Pages is static, the admin is a **local-only** tool — it runs under
`npm run dev` (a real server) but is excluded from the static build (the CI workflow
removes `src/app/nitesh` before exporting).

**Editing workflow:**
1. `npm run dev`, open **`/nitesh/admin`**, log in with `ADMIN_USERNAME` / `ADMIN_PASSWORD`
   (from `.env.local`).
2. Edit content / upload a photo or résumé → **Save**. This writes `data/content.json`
   (and files into `public/uploads/`) on your machine.
3. `git commit` + `git push` → the GitHub Action rebuilds and deploys (~1–2 min).

- `src/data/content.ts` holds the typed **defaults/seed**; `data/content.json` is the live
  content baked into the static build. **Reset to original** restores the seed.
- The admin login vars live only in `.env.local` (git-ignored) and are never needed by the
  deployed site.

> If a `.env.local` value contains `#` or `$`, quote it and escape `$`, e.g.
> `ADMIN_PASSWORD="p@ss#wo\$rd"` — otherwise `#` starts a comment and `$` triggers expansion.

---

## Layout

```
src/app/             routes (page-per-surface) + layout + global CSS
src/components/os/    reading views, landing, and the desktop OS + apps
src/components/admin/ the /nitesh/admin editor
src/lib/             content store + admin auth
src/data/content.ts  typed default content (seed)
src/content/*.md     markdown surfaced in the OS Finder
public/              static assets (avatar, logo, mntn bg, résumé)
data/content.json    live, editable content
```
