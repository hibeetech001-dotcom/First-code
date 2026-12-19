# Academic Portfolio — University Lecturer

A polished, responsive single-page academic portfolio built with **React 19**, **Vite 8**, **Tailwind CSS v4**, and **Lucide React**. Content lives in structured JSON files under `src/content/` and can be edited either directly or through the built-in **Sveltia CMS** at `/admin`.

**Repository:** [github.com/hibeetech001-dotcom/First-code](https://github.com/hibeetech001-dotcom/First-code)

> **Before publishing:** every value written in `CAPITALS` (for example `FULL_NAME`, `EMAIL_ADDRESS`, `PRIMARY_RESEARCH_AREA`) is a placeholder, and sample publications are labelled **Sample placeholder**. Replace them with verified information — see the checklist at the end.

---

## Quick start

Requirements: **Node.js 20.19+** (or 22.12+), npm, and — for the CMS and deployment — **Git** plus a GitHub account.

```bash
npm install           # install dependencies
npm run setup-admin   # one-time: create local /admin sign-in (.env, gitignored)
npm run dev           # start the dev server (http://localhost:5173)
npm run build         # create a production build in dist/
npm run preview       # preview the production build (http://localhost:4173)
```

No React Router is needed: the site is a single page with accessible anchor navigation (`#home`, `#about`, …).

### Editing content locally

The content manager is a static page at **`/admin`**. It is protected by the same email/password gate locally as it is on Vercel. The first time you edit on your machine:

```bash
npm run setup-admin  # asks for an email + password, writes ADMIN_* values to .env
npm run dev
```

Then open **http://localhost:5173/admin**, sign in with the email and password you entered, and in **Chrome or Edge** click **Work with Local Repository** and select the project folder (the one containing `.git`). Edits are saved directly to `src/content/` and `public/uploads/`, and the site reloads as you save. See [Content management](#1-content-management-cms).

The public portfolio itself never requires a login. To change the local admin password later, run `npm run setup-admin` again; the dev server reloads `.env` automatically.

---

## Project structure

```
api/                login + logout Vercel functions for the admin gate
lib/auth.js         signed-session helpers shared by the functions and middleware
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

The admin is **Git-based**: there is no database or backend to maintain. When you save in the deployed admin, JSON (and any uploaded media) is committed to your repository and Vercel rebuilds automatically. When you work with a local repository, saving writes the same files to disk so you can review and commit them yourself.

### Repository setting

The CMS is already connected to this project's GitHub repository (`public/admin/config.yml`):

```yaml
repo: hibeetech001-dotcom/First-code
```

If you rename, transfer, or fork the repository, update `repo:` to `OWNER/REPOSITORY` (for example `jane-doe/academic-portfolio`), commit, and push. The branch is set to `main`; change `branch:` if your repository uses another default branch.

### Option A — edit the deployed site

1. Deploy the repository to Vercel (see [Deploying](#9-deploying-to-vercel)).
2. Open `https://YOUR-SITE/admin/index.html`.
3. Choose **Sign In Using Access Token** and paste a GitHub **fine-grained personal access token**:
   - GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
   - **Repository access:** only the portfolio repository
   - **Repository permissions:** **Contents → Read and write** (Metadata read-only is added automatically)
   - Set a sensible expiry, generate, and copy the token
4. Edit a section, press **Save**, and wait for the Vercel deployment (usually under a minute).
5. Revoke the token at any time from the same GitHub settings page. It is stored only in your browser's local storage.

The CMS is configured with `auth_methods: [token]`, so no OAuth server or callback URL is required. If you later want a “Sign in with GitHub” button, deploy [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) to Cloudflare Workers and point `base_url` at it; this is optional.

### Option B — edit locally

This project is already a Git repository connected to GitHub, and local editing requires no GitHub token. Sveltia edits the working tree directly in the browser using the File System Access API:

1. Run `npm run setup-admin` once to create your local `/admin` sign-in (stored in `.env`, which is gitignored), then start `npm run dev`.
2. In **Chrome or Edge**, open `http://localhost:5173/admin` and sign in with the email and password you set.
3. Choose **Work with Local Repository** and select the **project root folder** (the one containing `.git`).
4. Grant **Edit files** permission when the browser asks.
5. Edit a section and press **Save**. Files under `src/content/` and `public/uploads/` change on disk, and the site hot-reloads.
6. Press **Sign out** when finished, then review and publish the changes:
   ```bash
   git status
   git diff
   git add .
   git commit -m "Update portfolio content"
   git push
   ```

Local folder access uses the File System Access API, so it is Chromium-only. The deployed CMS works in all modern browsers. If you copy the project without its `.git` folder, run `git init -b main`, add the remote, and make an initial commit before using local mode.

### Admin login gate (Vercel)

The deployed content manager can be protected by an email/password gate that runs on Vercel — no database and no extra service. It adds:

| Piece | Purpose |
| --- | --- |
| `public/login/index.html` | Sign-in page at `/login` |
| `api/login.js` | Verifies the credentials and sets a signed `HttpOnly` session cookie |
| `api/logout.js` | Clears the session |
| `middleware.js` | Redirects `/admin` to `/login` unless the cookie is valid |
| `scripts/dev-gate-plugin.js` | Runs the same middleware and API handlers inside `npm run dev` |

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

   For local development, `npm run setup-admin` does steps 1–2 and writes the same three values to `.env` for you; you can copy them from there into Vercel too.

4. Redeploy. Open `https://YOUR-SITE/admin` — you are redirected to `/login`; sign in and the admin loads.
5. Use the **Sign out** button in the bottom-right of the admin, or visit `/api/logout`, to end the session.

> **Set these before the first deploy.** The middleware fails closed: if the variables are missing, `/admin` redirects to `/login` and sign-in reports that it is not configured.

> **What this does and does not protect:** the gate controls who can load the admin UI. Saving content still uses the GitHub fine-grained token described above — that token is the actual write credential. The public portfolio remains public. On another static host (outside Vercel), `/admin` is protected only by GitHub authentication.

**Local development:** `npm run dev` now runs the same gate. `scripts/dev-gate-plugin.js` mounts `middleware.js`, `api/login.js`, and `api/logout.js` in the Vite dev server, so `/admin` behaves the same way on localhost. It reads `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `AUTH_SECRET` from `.env`, `.env.local`, `.env.development`, or `.env.development.local` without expanding `$` characters (so the `scrypt$...` hash stays intact); real shell environment variables take precedence. If the variables are missing, local `/admin` also fails closed and the terminal prints an `[admin-gate]` warning — run `npm run setup-admin` to create `.env` and restore your own credentials, and never commit `.env`. `npx vercel dev` still works if you want the full Vercel runtime locally. `npm run preview` serves the static production build only and does not include the gate.

**Operational notes:**

- Changing the password means generating a new hash, updating `ADMIN_PASSWORD_HASH`, and redeploying. Existing gate sessions stay valid until they expire; rotate `AUTH_SECRET` at the same time to sign everyone out immediately.
- Rotating `AUTH_SECRET` invalidates every existing session.
- The in-memory rate limiter is best-effort across serverless instances; it slows casual brute force but is not a replacement for a dedicated rate-limiting service.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `AUTH_SECRET` are server-side variables. Never prefix them with `VITE_`, which would expose them in the browser bundle.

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
- **Admin privacy:** `public/admin/index.html` has `noindex, nofollow`, and `public/robots.txt` disallows `/admin`, `/login`, and `/api/`. The deployed admin is additionally gated by the Vercel email/password login (see [Admin login gate](#admin-login-gate-vercel)); saving still requires a GitHub token. Never put tokens or secrets in `config.yml`.

---

## 9. Deploying to Vercel

The code is already pushed to **`hibeetech001-dotcom/First-code`** (branch `main`), and Vercel deploys from Git.

1. In **Vercel**, choose **Add New → Project**, import the repository, and keep the detected settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - Add the admin-gate variables `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `AUTH_SECRET` (see [Admin login gate](#admin-login-gate-vercel)). The gate fails closed, so set them before the first deploy.
   - Add `VITE_CONTACT_ENDPOINT` under **Environment Variables** if you use the contact form.
2. Click **Deploy**, open `https://YOUR-SITE.vercel.app/admin`, sign in at `/login` with the email and password, then sign in to Sveltia with a fine-grained token (see [Content management](#1-content-management-cms)).
3. Make a small edit, save, and confirm that a commit appears on GitHub and a new Vercel deployment starts. The live site updates when the build finishes.
4. After the final domain is known, update the canonical URL and absolute `og:url` / `og:image` values in `index.html`.

Future content updates: edit locally or in the deployed admin, then commit and push — every push to `main` triggers a new deployment. The gate cookie lasts 12 hours; the GitHub token is stored separately in your browser's local storage until you sign out of Sveltia or revoke it.

**Recreating the repository from scratch:** this repository is already initialized, committed, and pushed. If you copy the project folder without its Git history, install Git, then run the following. If you use a different repository — or rename, transfer, or fork this one — update `repo:` in `public/admin/config.yml` to `OWNER/REPOSITORY` and commit the change.

```bash
git init -b main
git add .
git commit -m "Academic portfolio with CMS"
git remote add origin https://github.com/hibeetech001-dotcom/First-code.git
git push -u origin main
```

`vercel.json` redirects `/admin`, `/admin/`, `/login`, and `/login/` to their `index.html` files. The admin is served as a static file; no SPA rewrite is required.

**Other hosts:** the site is fully static, so Netlify, Cloudflare Pages, and GitHub Pages work too. The CMS only needs a GitHub repository and a static host that rebuilds on push. The email/password gate in `middleware.js` + `api/` is **Vercel-specific**; on another host, `/admin` is protected only by GitHub authentication unless you port the gate to that platform's functions. For a GitHub Pages project site served from a subpath, set `base: '/repo/'` in `vite.config.js` and rebuild.

---

## 10. CMS troubleshooting

| Symptom | Likely cause / fix |
| --- | --- |
| Login says the repository is not found | `repo:` in `public/admin/config.yml` does not match the GitHub repository (`OWNER/REPOSITORY`), the token is not scoped to that repository, or the branch name is wrong |
| Save fails with permission errors | Token needs **Contents: Read and write**; if you enable the editorial workflow, it also needs **Pull requests: Read and write** |
| “Work with Local Repository” is missing | Not running on localhost, the folder has no `.git` directory, or the browser is not Chromium-based |
| Local editing cannot save or nothing changes on disk | Choose **Edit files** when the browser asks for folder permission, and make sure the selected folder is the project root with `.git` and `src/content/` |
| `git push` hangs after sign-in on Windows | Git for Windows' credential helper selector can stall in non-interactive terminals. In Git Bash, run `git config --local --add credential.helper ""` and `git config --local --add credential.helper manager`, then push again |
| Uploads do not appear on the site | Confirm the file is in `public/uploads/`, the saved path starts with `/uploads/`, and the deployment finished |
| Changes were committed but the site is unchanged | Check the Vercel deployment log — the build may have failed |
| Config error on the login screen | YAML indentation or an invalid option; compare against the [Sveltia config docs](https://sveltiacms.app/docs/config-basics) and the schema comment at the top of the file |
| `/admin` keeps redirecting to `/login` | The gate cookie is missing or invalid. Confirm `AUTH_SECRET` is set for the environment you are viewing and redeploy; private windows discard cookies when closed |
| Sign-in says it is not configured | Add `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `AUTH_SECRET` to the correct Vercel environment (Production vs Preview), then redeploy |
| Sign-in always says “Incorrect email or password” | Regenerate the hash with `npm run hash-password`, paste the complete `scrypt$...` value, and confirm `ADMIN_EMAIL` matches (it is case-insensitive) |
| Sign out leaves the GitHub session active | The gate session and the Sveltia GitHub token are separate; use Sveltia's own sign-out to clear the token |
| `/login` is 404 on a non-Vercel host | `/login` is a Vercel redirect; use `/login/index.html` or add an equivalent rewrite |
| Admin returns 404 | Use `/admin` (or `/admin/index.html`); confirm `dist/admin/index.html` exists after `npm run build` |
| Admin page will not load | The Sveltia script is loaded from jsDelivr; check network access or self-host the pinned script |
| Token expired or was revoked | Generate a new fine-grained token and sign in again |

`npm run build` does **not** validate the CMS configuration. To check it, open the admin login screen: configuration errors are displayed there before sign-in.

---

## Pre-publish checklist

- [ ] Replace every `CAPITALS` placeholder in `src/content/` (or through `/admin`)
- [ ] Replace `portrait-placeholder.svg` and `about-placeholder.svg` with real images (and update alt text)
- [ ] Replace the sample publications with verified citations and remove `isSample: true`
- [ ] Verify degrees, certifications, experience, awards, conferences, and memberships
- [ ] Add real `email`, `phone`, `address`, and profile URLs (or leave unused fields empty)
- [ ] Replace `CV_FILE.pdf` and `sample-publication.pdf`; update/remove PDF links
- [ ] Replace `og-cover.png` / favicon if your initials are not “FN”, and update `index.html` meta tags with real values and absolute URLs
- [ ] Edit content locally at `http://localhost:5173/admin/index.html` (**Work with Local Repository**) and save a test change
- [ ] Commit and push the content to `main`
- [ ] Generate `ADMIN_PASSWORD_HASH` (`npm run hash-password`) and `AUTH_SECRET` (`npm run generate-secret`)
- [ ] Import `hibeetech001-dotcom/First-code` into Vercel, add `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SECRET` (and `VITE_CONTACT_ENDPOINT` if used) **before** deploying, then deploy and confirm the live site
- [ ] Sign in at `https://YOUR-SITE/login`, confirm `/admin` loads, and use **Sign out**
- [ ] Sign in at the deployed `/admin` with a fine-grained token, make a test edit, and confirm the rebuild
- [ ] Configure `VITE_CONTACT_ENDPOINT` (or keep the honest fallback) and test a real submission
- [ ] Run `npm run build` and spot-check the result
