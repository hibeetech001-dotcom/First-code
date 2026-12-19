# Academic Portfolio — University Lecturer

A polished, responsive single-page academic portfolio built with **React 19**, **Vite 8**, **Tailwind CSS v4**, and **Lucide React**. Content lives in structured JSON files under `src/content/` and can be edited either directly or through the built-in **Sveltia CMS** at `/admin`.

**Repository:** [github.com/hibeetech001-dotcom/First-code](https://github.com/hibeetech001-dotcom/First-code)

> **Before publishing:** every value written in `CAPITALS` (for example `FULL_NAME`, `EMAIL_ADDRESS`, `PRIMARY_RESEARCH_AREA`) is a placeholder, and sample publications are labelled **Sample placeholder**. Replace them with verified information — see the checklist at the end.

---

## Quick start

Requirements: **Node.js 20.19+** (or 22.12+), npm, and — for the CMS and deployment — **Git** plus a GitHub account.

```bash
npm install           # install dependencies
npm run setup-admin   # one-time: admin email/password + GitHub token in .env (gitignored)
npm run dev           # start the dev server (http://localhost:5173)
npm run build         # create a production build in dist/
npm run preview       # preview the production build (http://localhost:4173)
```

No React Router is needed: the site is a single page with accessible anchor navigation (`#home`, `#about`, …).

### Editing content locally

The content manager is a static page at **`/admin`**. Locally it runs behind the same email/password gate as on Vercel, and it saves through the same GitHub connection. The first time you edit on your machine:

```bash
npm run setup-admin  # asks for admin email/password + GitHub token, writes them to .env
npm run dev
```

Open **http://localhost:5173/admin** and sign in with the email and password you entered. The content manager opens directly — there is no separate Sveltia/GitHub sign-in screen. Saving commits to branch `main` on GitHub, exactly like the deployed admin, which triggers a Vercel deployment. To review changes before pushing, edit `src/content/` and `public/uploads/` manually with `git diff`, or use a separate branch. See [Content management](#1-content-management-cms).

The public portfolio itself never requires a login. To change the local admin password or replace the GitHub token later, run `npm run setup-admin` again (leave the token prompt blank to keep the existing token), then restart `npm run dev` if it was already running so it picks up the new `.env`.

---

## Project structure

```
api/                login, logout, and cms-token Vercel functions for the admin gate
lib/auth.js         signed-session helpers shared by the functions and middleware
lib/cms-token.js    reads and validates the server-side GitHub CMS token
middleware.js       Vercel Routing Middleware that protects /admin
scripts/            hash-password, generate-secret, setup-admin, and the local dev-gate plugin
public/
  admin/            Sveltia CMS (index.html + config.yml)
  login/            email/password sign-in page
  documents/        CV_FILE.pdf and sample-publication.pdf (replace with real files)
  images/           portrait, about visual, and Open Graph cover
  uploads/          CMS uploads (kept in Git with .gitkeep; served at /uploads/...)
  favicon.svg/.ico  monogram favicon (initials "FN")
src/
  content/          ← ALL editable content
    profile.json    personal details, hero, about
    intros.json     section introduction paragraphs
    teaching.json   courses and teaching approach
    research.json   interests, projects, objectives, collaboration
    experience.json academic appointments
    qualifications.json degrees, certifications, training
    achievements.json awards and recognition
    conferences.json events and memberships
    profiles.json   academic profile links
    publications/   one JSON file per publication
  data/
    lecturerData.js assembles content for the components (no editing needed)
    navigation.js   navbar / footer links
  components/       one component per section + shared UI
  hooks/            active-section scroll spy, scrolled state
  services/         contactService.js (form delivery)
  utils/            helpers, validation, icon map
  pages/Home.jsx    section order
  index.css         design tokens, base styles, animations
index.html          SEO / Open Graph meta tags and Google Fonts
vercel.json         Vercel build settings, /admin + /login redirects
.env.example        optional contact endpoint and admin-gate variables
```

---

## 1. Content management (CMS)

The admin is **Git-based**: there is no database or backend to maintain. Saving in `/admin` — locally or on Vercel — commits JSON (and any uploaded media) to branch `main` on GitHub, and Vercel rebuilds automatically. To change files without pushing yet, edit `src/content/` and `public/uploads/` directly and review them with `git diff` (or work on a separate branch).

### Repository setting

The CMS is already connected to this project's GitHub repository (`public/admin/config.yml`):

```yaml
repo: hibeetech001-dotcom/First-code
```

If you rename, transfer, or fork the repository, update `repo:` to `OWNER/REPOSITORY` (for example `jane-doe/academic-portfolio`), commit, and push. The branch is set to `main`; change `branch:` if your repository uses another default branch.

### GitHub access token (one-time setup)

Sveltia saves content through the GitHub API, so it needs a **fine-grained personal access token**. Create it once and keep it in server environment variables — never in `public/admin/config.yml` or a `VITE_` variable:

1. GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. **Repository access:** only `hibeetech001-dotcom/First-code`.
3. **Repository permissions:** **Contents → Read and write** (Metadata read-only is added automatically). If you later enable the CMS editorial workflow, add **Pull requests → Read and write** too.
4. Set a sensible expiry, generate the token, and copy it.
5. Store it as `GITHUB_CMS_TOKEN`:
   - **Local:** run `npm run setup-admin`, or add `GITHUB_CMS_TOKEN=...` to the gitignored `.env`.
   - **Vercel:** **Project → Settings → Environment Variables** (Production, and Preview if you use preview deployments), then redeploy.

You never type this token into the browser. After the email/password gate accepts your session, the admin page requests the token from `/api/cms-token` (which verifies the signed session cookie itself and sends `Cache-Control: no-store`), checks it with GitHub, and opens Sveltia directly.

### Option A — edit the deployed site

1. Deploy the repository to Vercel with `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SECRET`, and `GITHUB_CMS_TOKEN` set (see [Deploying to Vercel](#9-deploying-to-vercel)).
2. Open `https://YOUR-SITE/admin`. You are redirected to `/login`.
3. Enter your admin email and password. The content manager opens directly — there is no second Sveltia sign-in screen or token prompt.
4. Edit a section, press **Save**, and wait for the Vercel deployment (usually under a minute).
5. Press **Sign out** (bottom-right) when finished. It clears both the admin session cookie and the cached GitHub token from your browser.

The CMS is configured with `auth_methods: [token]`, so no OAuth server or callback URL is required. The login page is the only sign-in the editor sees.

### Option B — edit through `/admin` locally

`npm run dev` runs the same email/password gate, token hand-off, and CMS as Vercel via `scripts/dev-gate-plugin.js`:

1. Run `npm run setup-admin` once to save `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SECRET`, and `GITHUB_CMS_TOKEN` in `.env` (gitignored), then start `npm run dev`.
2. Open `http://localhost:5173/admin`, sign in with your email and password, and the content manager opens directly.
3. Edit a section and press **Save**. The changes are committed to branch `main` on GitHub, exactly as in the deployed admin, which starts a new Vercel deployment. To preview local edits without pushing, work on a separate branch or edit `src/content/` and `public/uploads/` manually and review with `git diff`.
4. Press **Sign out** when finished.

> The Sveltia admin page always opens directly after the email/password gate; its own sign-in screen is not shown. The **GitHub token** described above is the only GitHub credential, and the CMS always saves through it to the repository configured in `public/admin/config.yml`. To edit files on disk without pushing, edit `src/content/` and `public/uploads/` directly.

### Admin login gate (Vercel)

The deployed content manager can be protected by an email/password gate that runs on Vercel — no database and no extra service. It adds:

| Piece | Purpose |
| --- | --- |
| `public/login/index.html` | Sign-in page at `/login` |
| `api/login.js` | Verifies the credentials and sets a signed `HttpOnly` session cookie |
| `api/logout.js` | Clears the session |
| `api/cms-token.js` | Returns the server-side GitHub CMS token only to a request with a valid signed session |
| `lib/auth.js` | Shared session signing/verification and cookie helpers |
| `lib/cms-token.js` | Reads and validates `GITHUB_CMS_TOKEN` from the environment |
| `middleware.js` | Redirects `/admin` to `/login` unless the cookie is valid |
| `scripts/dev-gate-plugin.js` | Runs the same middleware and API handlers (including `/api/cms-token`) inside `npm run dev` |

The password is never shipped to the browser: Vercel checks a **scrypt hash** stored in an environment variable. Sessions last 12 hours and are signed with `AUTH_SECRET`. Failed attempts are delayed and rate-limited per server instance.

**Set it up once:**

1. Generate a password hash (12+ characters):
   ```bash
   npm run hash-password
   ```
   Copy the entire `scrypt$...` value. If the hidden prompt is unavailable in your terminal, pass the password as an argument (`npm run hash-password -- "your password"`); this may leave it in your shell history.
2. Generate a signing secret:
   ```bash
   npm run generate-secret
   ```
3. In **Vercel → Project → Settings → Environment Variables**, add these for **Production** (and **Preview** if you want the gate on preview deployments):

   | Name | Value |
   | --- | --- |
   | `ADMIN_EMAIL` | The email you will type at `/login` (case-insensitive) |
   | `ADMIN_PASSWORD_HASH` | The `scrypt$...` value from step 1 |
   | `AUTH_SECRET` | The value from step 2 (32+ characters) |

   Saving content also needs `GITHUB_CMS_TOKEN` (see [GitHub access token](#github-access-token-one-time-setup)). For local development, `npm run setup-admin` does steps 1–2, asks for the GitHub token, and writes all four values to `.env`; you can copy them from there into Vercel too.

4. Redeploy. Open `https://YOUR-SITE/admin` — you are redirected to `/login`; sign in and the admin connects to GitHub using the server-held token.
5. Use the **Sign out** button in the bottom-right of the admin, or visit `/api/logout`, to end the session. The button also clears the cached GitHub token and integration preferences from the browser.

> **Set these before the first deploy.** The middleware fails closed: if `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, or `AUTH_SECRET` is missing, `/admin` redirects to `/login` and sign-in reports that it is not configured. If `GITHUB_CMS_TOKEN` is missing, sign-in still succeeds but `/admin` shows GitHub setup steps instead of the editor, and the terminal/server log prints a warning.

> **What this does and does not protect:** the gate controls who can load the admin UI and who can obtain the GitHub token from `/api/cms-token`, which verifies the signed session itself. Saving content still uses the GitHub fine-grained token — that token is the actual write credential, and it is sent to the browser of a signed-in admin because Sveltia calls GitHub directly. The public portfolio remains public. The `/api/cms-token` hand-off and the email/password gate are Vercel-specific; see [Other hosts](#9-deploying-to-vercel).

**Local development:** `npm run dev` runs the same gate. `scripts/dev-gate-plugin.js` mounts `middleware.js`, `api/login.js`, `api/logout.js`, and `api/cms-token.js` in the Vite dev server, so `/admin` behaves the same way on localhost. It reads `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SECRET`, and `GITHUB_CMS_TOKEN` from `.env`, `.env.local`, `.env.development`, or `.env.development.local` without expanding `$` characters (so the `scrypt$...` hash stays intact); real shell environment variables take precedence. If the gate variables are missing, local `/admin` fails closed and the terminal prints an `[admin-gate]` warning; if `GITHUB_CMS_TOKEN` is missing, it prints an `[admin-cms-token]` warning and the admin shows setup steps after sign-in. Run `npm run setup-admin` to create `.env` with your own credentials and token, and never commit `.env`. `npx vercel dev` still works if you want the full Vercel runtime locally. `npm run preview` serves the static production build only and does not include the gate or API endpoints.

**Operational notes:**

- Changing the password means generating a new hash, updating `ADMIN_PASSWORD_HASH`, and redeploying. Existing gate sessions stay valid until they expire; rotate `AUTH_SECRET` at the same time to sign everyone out immediately.
- Rotating `AUTH_SECRET` invalidates every existing gate session.
- Rotating `GITHUB_CMS_TOKEN` (or replacing a revoked/expired token) takes effect the next time the admin page is loaded; update it in Vercel (and `.env` locally) and redeploy.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SECRET`, and `GITHUB_CMS_TOKEN` are server-side variables. Never prefix them with `VITE_`, put them in `public/admin/config.yml`, or commit them; `VITE_` variables and anything under `public/` are shipped to the browser.
- `/api/cms-token` returns `Cache-Control: no-store`, requires a valid signed session, and never includes secrets in its error messages.
- The in-memory rate limiter is best-effort across serverless instances; it slows casual brute force but is not a replacement for a dedicated rate-limiting service.

### What the CMS manages

| Sidebar item | File |
| --- | --- |
| Profile & About | `src/content/profile.json` |
| Section Introductions | `src/content/intros.json` |
| Teaching | `src/content/teaching.json` |
| Research | `src/content/research.json` |
| Academic Experience | `src/content/experience.json` |
| Qualifications & Certifications | `src/content/qualifications.json` |
| Achievements & Awards | `src/content/achievements.json` |
| Conferences & Activities | `src/content/conferences.json` |
| Professional Profiles | `src/content/profiles.json` |
| Publications | `src/content/publications/*.json` |

Publication categories (Journal, Conference, Book, Report) are defined in `src/data/lecturerData.js` and mirrored in the CMS select options. If you add a category, update both places.

### Media

- Uploads are written to **`public/uploads/`** and referenced as **`/uploads/...`**.
- Images and PDFs share that folder; the CMS asset library lets you reuse existing files.
- Existing assets in `public/images/` and `public/documents/` remain valid and can be replaced through the CMS or manually.
- `public/admin/config.yml` is public by design. Never put tokens or secrets in it.

---

## 2. Updating content without the CMS

You can edit the JSON files directly and rebuild. `src/data/lecturerData.js` only assembles them for the components, so no component changes are required.

| File | Controls |
| --- | --- |
| `src/content/profile.json` | Name, initials, title, department, university, photos, CV, email, phone, address, LinkedIn, hero, about |
| `src/content/intros.json` | Introduction paragraph for each section |
| `src/content/teaching.json` | Courses (code, title, level, description, topics, icon) and teaching approach |
| `src/content/research.json` | Interest cards, current projects, objectives, collaboration interests |
| `src/content/experience.json` | Academic appointments timeline |
| `src/content/qualifications.json` | Degrees, certifications, training & workshops |
| `src/content/achievements.json` | Awards, scholarships, grants, recognition |
| `src/content/conferences.json` | Events and professional memberships |
| `src/content/profiles.json` | Academic profile platforms (only shown when a real URL is added) |
| `src/content/publications/*.json` | One publication per file |
| `src/data/lecturerData.js` | Publication categories and the data assembly (normally untouched) |

Also replace the placeholder metadata in **`index.html`** (`<title>`, description, Open Graph / Twitter tags).

**Icons:** use any key listed in `src/utils/iconMap.js` (for example `award`, `graduation-cap`, `microscope`, `users`). The same list is available in the CMS icon dropdowns. Unknown keys fall back to a default icon.

---

## 3. Replacing the photo (and about visual)

**Through the CMS:** open **Profile & About → Personal details** and upload a new **Portrait image** and **About section image**, then update the alt text. Uploads go to `public/uploads/`.

**Manually:**

1. Add your image to `public/images/` — for example `public/images/portrait.jpg` (a portrait crop, roughly 4:5, works best). Compress it to keep the page fast.
2. In `src/content/profile.json` → `personal`:
   ```json
   "profileImage": "/images/portrait.jpg",
   "profileImageAlt": "Portrait of Dr Your Name",
   ```
3. For the About section, add `public/images/about.jpg` and update `aboutImage` and `aboutImageAlt` the same way.
4. The “Placeholder portrait” / “Academic visual placeholder” labels are shown only while the file path contains the word `placeholder`; they disappear automatically once you use your own image files.

Keep your own photos in the 4:5 aspect ratio (e.g. 800×1000 px) to avoid cropping surprises.

---

## 4. Adding publications

**Through the CMS:** open **Publications → New Publication**, fill in the fields, and save. Upload a PDF if you have one; leave it blank if you do not. Leave the **Sample placeholder** switch off for real citations.

**Manually:** add a JSON file to `src/content/publications/`, for example `my-paper-2026.json`:

```json
{
  "category": "journal",
  "title": "Full title of the publication",
  "authors": ["Your Name", "Co-author Name"],
  "year": 2026,
  "venue": "Journal or conference name · volume, pages",
  "abstract": "Short abstract or summary.",
  "keywords": ["keyword one", "keyword two"],
  "doi": "10.1234/example",
  "url": "https://publisher.example/...",
  "pdf": "/uploads/my-paper.pdf",
  "isSample": false
}
```

- **The filename is the React key** (for example `my-paper-2026.json` → `my-paper-2026`). Use lowercase letters and hyphens. The CMS generates a `year-slug` filename automatically.
- **Search** matches title, authors, venue, abstract, keywords, year, and category.
- **Category tabs** come from `publicationCategories`; counts update automatically.
- **Sorting** offers newest, oldest, and title A–Z.
- **Action buttons appear only when data exists.** Leave `url`, `doi`, or `pdf` out (or empty) to hide the corresponding button — no broken links. A DOI may be entered raw (`10.xxxx/...`) or as a full `https://doi.org/...` URL.
- **PDFs:** upload through the CMS (stored in `public/uploads/`) or place the file in `public/documents/` and reference it as `/documents/filename.pdf`.
- Delete the six sample files (or turn off `isSample` after replacing them with real citations). While any `isSample: true` entry exists, a notice explains that samples are shown.

---

## 5. Uploading your CV

**Through the CMS:** open **Profile & About → Personal details**, upload the **CV file** (PDF), and set the **CV download filename** visitors will see.

**Manually:**

1. Replace **`public/documents/CV_FILE.pdf`** with your real CV (keeping the same filename is the simplest option).
2. Or use a different filename and update `cvFile` and `cvFileName` in `src/content/profile.json`.
3. The “Download Academic CV” buttons in the hero and mobile menu appear automatically while `cvFile` points to an existing file. Leave it empty to hide them.

---

## 6. Contact form

The form validates all fields in the browser (required fields, email format, length limits) and shows inline errors. It **never pretends to send**: with no service configured, a valid submission shows a clear “not configured” notice with a **Copy message** button, and an email-draft button when `personal.email` is a real address.

To enable real delivery:

1. Create a form endpoint that accepts a JSON `POST` — for example [Formspree](https://formspree.io), Basin, or your own serverless function.
2. Copy `.env.example` to `.env` and set:
   ```env
   VITE_CONTACT_ENDPOINT=https://formspree.io/f/your-form-id
   ```
3. Restart/redeploy. The form then sends `{ fullName, email, subject, message }` as JSON and reports success or an honest error message (the service should return HTTP 2xx on success).
4. On Vercel, add the same `VITE_CONTACT_ENDPOINT` under **Settings → Environment Variables**, then redeploy.

**Direct email links** (`mailto:` buttons, contact row links, footer) appear only after `personal.email` is replaced with a valid address. Phone and LinkedIn links behave the same way; leave a field empty to hide that row.

---

## 7. Professional profiles

`src/content/profiles.json` lists Google Scholar, ORCID, ResearchGate, LinkedIn, Academia.edu, and an institutional profile. Each entry is displayed **only after** `url` contains a complete `http://` or `https://` address. Entries with empty URLs are hidden, and until at least one URL is added the section shows a neutral “Verified profiles will appear here” note. You can also set `personal.linkedIn` for extra LinkedIn links in the contact section and footer.

The CMS labels this collection **Professional Profiles**. The `id` field controls the platform tile (`google-scholar`, `orcid`, `researchgate`, `linkedin`, `academia`, `institution`); unknown IDs fall back to initials.

---

## 8. Branding, SEO & accessibility notes

- **Favicon:** `public/favicon.svg`, `favicon.ico`, and `apple-touch-icon.png` are generated from the initials `FN` in `personal.initials`. If your initials differ, regenerate or replace these files (the `FN` monogram also appears in the navbar, hero, footer, and `public/images/og-cover.png`).
- **Admin branding:** `app_title` and the `/favicon.svg` logo are set in `public/admin/config.yml`.
- **Open Graph cover:** `public/images/og-cover.png` (1200×630) currently shows `FULL_NAME / ACADEMIC_TITLE` placeholders. Replace it with your own cover image (keep the same path/size), update the meta tags in `index.html`, and after deploying change `og:image` / `twitter:image` to an **absolute URL** plus a canonical link.
- **Accessibility built in:** semantic landmarks, skip-to-content link, labelled controls, keyboard-accessible mobile menu with focus trap/Escape, visible focus rings, `prefers-reduced-motion` support, and alt text from data.
- **Sample assets:** the portrait/about illustrations are original SVG placeholders, and the PDFs in `public/documents/` are placeholder documents marked as samples. Replace all of them before launch.
- **Admin privacy:** `public/admin/index.html` has `noindex, nofollow`, and `public/robots.txt` disallows `/admin`, `/login`, and `/api/`. The deployed admin is additionally gated by the Vercel email/password login (see [Admin login gate](#admin-login-gate-vercel)); saving still requires the server-held GitHub token, which `/api/cms-token` hands to the page only for a valid signed session and which stays in that browser's local storage while the admin is in use until **Sign out**. Never put tokens or secrets in `config.yml`.

---

## 9. Deploying to Vercel

The code is already pushed to **`hibeetech001-dotcom/First-code`** (branch `main`), and Vercel deploys from Git.

1. In **Vercel**, choose **Add New → Project**, import the repository, and keep the detected settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - Add `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SECRET`, and `GITHUB_CMS_TOKEN` (see [Admin login gate](#admin-login-gate-vercel) and [GitHub access token](#github-access-token-one-time-setup)). The gate fails closed, so set the first three before the first deploy; without `GITHUB_CMS_TOKEN`, sign-in succeeds but `/admin` only shows setup steps.
   - Add `VITE_CONTACT_ENDPOINT` under **Environment Variables** if you use the contact form.
2. Click **Deploy**, open `https://YOUR-SITE.vercel.app/admin`, sign in at `/login` with the email and password, and the content manager opens directly using the server-held GitHub token (see [Content management](#1-content-management-cms)).
3. Make a small edit, save, and confirm that a commit appears on GitHub and a new Vercel deployment starts. The live site updates when the build finishes.
4. After the final domain is known, update the canonical URL and absolute `og:url` / `og:image` values in `index.html`.

Future content updates: edit locally or in the deployed admin, then commit and push — every push to `main` triggers a new deployment. The gate cookie lasts 12 hours. After you sign in, the admin fetches the GitHub token from `/api/cms-token` and keeps it in that browser's local storage while you edit; **Sign out** clears both the gate cookie and the cached token, and rotating `GITHUB_CMS_TOKEN` on the server takes effect on the next admin load.

**Recreating the repository from scratch:** this repository is already initialized, committed, and pushed. If you copy the project folder without its Git history, install Git, then run the following. If you use a different repository — or rename, transfer, or fork this one — update `repo:` in `public/admin/config.yml` to `OWNER/REPOSITORY` and commit the change.

```bash
git init -b main
git add .
git commit -m "Academic portfolio with CMS"
git remote add origin https://github.com/hibeetech001-dotcom/First-code.git
git push -u origin main
```

`vercel.json` redirects `/admin`, `/admin/`, `/login`, and `/login/` to their `index.html` files. The admin is served as a static file; no SPA rewrite is required.

**Other hosts:** the public portfolio is fully static, so Netlify, Cloudflare Pages, and GitHub Pages work too. The email/password gate in `middleware.js` + `api/` and the `/api/cms-token` hand-off are **Vercel-specific**. On a static-only host, `/admin` cannot obtain `GITHUB_CMS_TOKEN` or verify the admin session, so either port those functions to the host's serverless platform or configure a different Sveltia authentication backend. For a GitHub Pages project site served from a subpath, set `base: '/repo/'` in `vite.config.js` and rebuild.

---

## 10. CMS troubleshooting

| Symptom | Likely cause / fix |
| --- | --- |
| `/admin` keeps redirecting to `/login` | The gate cookie is missing or invalid. Confirm `AUTH_SECRET` is set for the environment you are viewing and redeploy; private windows discard cookies when closed |
| Sign-in says it is not configured | Add `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `AUTH_SECRET` to the correct Vercel environment (Production vs Preview), then redeploy |
| Sign-in always says “Incorrect email or password” | Regenerate the hash with `npm run hash-password`, paste the complete `scrypt$...` value, and confirm `ADMIN_EMAIL` matches (it is case-insensitive) |
| After signing in, the page says “Connect GitHub to continue” | `GITHUB_CMS_TOKEN` is missing or malformed on the server. Add a fine-grained token for this repository with **Contents: Read and write** to Vercel (or `.env` locally), redeploy/restart, then select **Try again** |
| “GitHub rejected the token” after signing in | `GITHUB_CMS_TOKEN` expired or was revoked. Create a new fine-grained token with **Contents: Read and write** for this repository, update Vercel/`.env`, redeploy/restart, then select **Try again** |
| “Content manager could not load” with a repository, branch, access, or configuration message | `repo:` or `branch:` in `public/admin/config.yml` does not match GitHub, the token is not scoped to that repository, or the YAML is invalid. The panel includes the detail reported by Sveltia; fix the setting/config, push, and reload |
| “GitHub session ended” | Sveltia cleared its cached GitHub token because GitHub returned 401/403/404, the token lost repository access, or the CMS signed out. Select **Try again**; if it keeps happening, replace `GITHUB_CMS_TOKEN` with a new fine-grained token that has **Contents: Read and write** |
| “Can't reach GitHub” or “GitHub connection check failed” | Network problem, content blocker, or GitHub rate limit. Wait a moment and select **Try again** |
| “Browser storage is blocked” | Allow local storage for the site (private/incognito modes may block it), then select **Try again** |
| Save fails with permission errors | Token needs **Contents: Read and write**; if you later enable the editorial workflow, it also needs **Pull requests: Read and write** |
| Uploads do not appear on the site | Confirm the file is in `public/uploads/`, the saved path starts with `/uploads/`, and the deployment finished |
| Changes were committed but the site is unchanged | Check the Vercel deployment log — the build may have failed |
| Admin page will not load / “Sveltia CMS did not finish loading” | The Sveltia script is loaded from jsDelivr; check network access or a content blocker, or self-host the pinned script |
| `/login` is 404 on a non-Vercel host | `/login` and the API functions are Vercel-specific; see [Other hosts](#9-deploying-to-vercel) |
| Admin returns 404 | Use `/admin` (or `/admin/index.html`); confirm `dist/admin/index.html` exists after `npm run build` |

`npm run build` does **not** validate the CMS configuration. To check it, open `/admin` and sign in: configuration, repository, and token errors are shown in the admin page's own error panel (with the detail Sveltia reports) instead of Sveltia's sign-in screen. You can also compare the file against the schema comment at the top of `public/admin/config.yml`.

---

## Pre-publish checklist

- [ ] Replace every `CAPITALS` placeholder in `src/content/` (or through `/admin`)
- [ ] Replace `portrait-placeholder.svg` and `about-placeholder.svg` with real images (and update alt text)
- [ ] Replace the sample publications with verified citations and remove `isSample: true`
- [ ] Verify degrees, certifications, experience, awards, conferences, and memberships
- [ ] Add real `email`, `phone`, `address`, and profile URLs (or leave unused fields empty)
- [ ] Replace `CV_FILE.pdf` and `sample-publication.pdf`; update/remove PDF links
- [ ] Replace `og-cover.png` / favicon if your initials are not “FN”, and update `index.html` meta tags with real values and absolute URLs
- [ ] Run `npm run setup-admin` (or edit `src/content/` directly), then start `npm run dev`, open `http://localhost:5173/admin`, sign in, make a test edit, and confirm it saves to GitHub
- [ ] Commit and push the content to `main`
- [ ] Generate `ADMIN_PASSWORD_HASH` (`npm run hash-password`) and `AUTH_SECRET` (`npm run generate-secret`), and create a fine-grained `GITHUB_CMS_TOKEN` with **Contents: Read and write** for this repository
- [ ] Import `hibeetech001-dotcom/First-code` into Vercel; add `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SECRET`, and `GITHUB_CMS_TOKEN` (and `VITE_CONTACT_ENDPOINT` if used) **before** deploying, then deploy and confirm the live site
- [ ] Open `https://YOUR-SITE/admin`, confirm you are redirected to `/login`, sign in, verify the content manager opens directly, and use **Sign out**
- [ ] Sign in at the deployed `/admin` again, make a test edit, and confirm a commit appears on GitHub and a new Vercel deployment starts
- [ ] Configure `VITE_CONTACT_ENDPOINT` (or keep the honest fallback) and test a real submission
- [ ] Run `npm run build` and spot-check the result
