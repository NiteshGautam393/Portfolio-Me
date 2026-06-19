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

## Build & deploy (self-hosted)

```bash
npm run build
npm run start                # serves on port 3000
```

Runs as a long-lived Node server (your own host / `niteshgautam.com.np`), which is
required because content and uploads are written to the filesystem at runtime.

Required environment variables (set in `.env.local` for dev, or your server env in prod):

| Var | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public base URL, used for OG/canonical links |
| `ADMIN_USERNAME` | Admin login username (secret) |
| `ADMIN_PASSWORD` | Admin login password (secret) |
| `ADMIN_SESSION_SECRET` | Long random string for signing the session cookie (`openssl rand -hex 32`) |

> If a value contains `#` or `$`, quote it and escape `$` in `.env`, e.g.
> `ADMIN_PASSWORD="p@ss#wo\$rd"` — otherwise `#` starts a comment and `$` triggers expansion.

---

## Content & admin

All site content is editable from a hidden admin at **`/nitesh/admin`** (no link to it
anywhere; `noindex`). Log in with `ADMIN_USERNAME` / `ADMIN_PASSWORD`.

- `src/data/content.ts` holds the typed **defaults/seed**.
- The live content is `data/content.json` (auto-seeded from the defaults on first run,
  then edited via the admin). It's committed *and* written at runtime, so edits survive
  restarts. Editing on the server diverges the working tree from git — expected; commit
  `data/content.json` from the server to back up edits.
- The admin's structured forms edit every section; **Save** writes the JSON and the site
  updates immediately. **Reset to original** restores the seed.
- The Profile tab uploads a new photo / résumé into `public/uploads/` (served live).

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
