# Aava Floristi & Spa — Studio Menu Folio Website

Bilingual (`EN` / `FI`) boutique website for **Aava Floristi & Spa** (`Tmi - Trian`, Est. 2016 in Finland) — a 2-in-1 fresh flower boutique and quiet nail, spa, and kahvi studio.

Built as a fast, zero-framework static site (`HTML` / `CSS` / `JS`) with **data-driven JSON content**, a built-in **On-Page Owner Visual Editor** backed by **Cloudflare Workers + GitHub**, a Resend-powered `/api/inquiry` endpoint for customer inquiries, and optional **Pages CMS** support.

---

## Architecture Overview

```text
Visitor Browser (Normal Visit)
  └── index.html + assets/styles.css + assets/app.js + data/*.json
        (0 KB of editor code loaded; fast static CDN delivery)

Owner Browser (Visit /?edit=1 or click "Owner" in footer)
  └── Lazy-loads assets/editor.css + assets/editor.js
        ├── POST /api/auth    ──► src/api/auth.mjs    (Verifies OWNER_PASSWORD, sets HttpOnly signed cookie)
        └── POST /api/publish ──► src/api/publish.mjs (Validates allow-listed JSON + images, creates 1 atomic GitHub commit)
                                        │
                                        ▼
                                 GitHub Repository (redesign-v2)
                                        │
                                        ▼ (Auto-deploy in ~20 seconds)
                              Live Cloudflare Worker
```

---

## Git Branches

| Branch | Purpose |
| :--- | :--- |
| `master` | Original pre-redesign baseline (`c64b7ee`) |
| `redesign` | Version 1 Nordic Atelier redesign (`19ca572`) |
| `redesign-v2` | Studio Menu Folio v2 + `data/*.json` + Pages CMS + Owner Visual Editor |
| `redesign-v3` | Nordic Evening Conservatory redesign + dedicated `nails.html` Lookbook |
| `redesign-v4` | **Active version** — GSAP 3.13 conservatory motion, complete 7-section service menu (58 services + 7 nail add-ons), and **€0/month, 0%-commission Direct Web Booking** backed by Cloudflare Workers + Google Calendar + Resend |

Switch branches anytime to compare or revert:
```bash
git checkout master      # original site
git checkout redesign    # v1 redesign
git checkout redesign-v2 # current Studio Menu Folio + visual editor
```

---

## Project Structure

```text
AavaFloristi/
├── index.html                        # Semantic bilingual page, inline Phosphor SVG sprite, inquiry form
├── wrangler.jsonc                    # Cloudflare Worker config (static assets + /api/* Worker, nodejs_compat)
├── _headers                          # Security & cache headers for static files
├── .assetsignore                     # Files that must never be served publicly (src/, docs, config)
├── .pages.yml                        # Optional Pages CMS schema mapped to data/*.json and assets/images
├── .env.example                      # Template of required secrets (copy to .dev.vars for local dev) (no real secrets)
├── PRODUCT.md                        # Product truth, audience, and content boundaries
├── DESIGN.md                         # Studio Menu Folio design system tokens and rules
├── LOG.md                            # Chronological changelog by date
├── data/                             # Editable bilingual JSON data files
│   ├── campaign.json                 # Toggleable seasonal Campaign Pop-up (ON/OFF, photo, EN/FI copy)
│   ├── shop.json                     # Phone, EN/FI address placeholder, Google rating, opening hours
│   ├── flowers.json                  # Top 3 opening folio tabs + filterable Flower & Plant showcase cards
│   ├── spa.json                      # Top Spa & Kahvi photo, massage room photo, treatment menu & guide prices
│   └── gift-story.json               # 2-in-1 Gift Card dropdown options (€) + Our Story boutique photo
├── assets/
│   ├── styles.css                    # Daylight Folio & Evening Folio (dark mode) styles
│   ├── app.js                        # Dynamic JSON loader, EN/FI toggle, live Helsinki hours, Gift Card calculator, inquiry form handler
│   ├── content-fallback.js           # Offline fallback mirror of data/*.json for double-clicking index.html via file://
│   ├── editor.css                    # On-Page Visual Editor styles (lazy-loaded only on ?edit=1)
│   ├── editor.js                     # On-Page Visual Editor controller + client-side photo resizer/compressor
│   ├── fonts/                        # Self-hosted Brygada 1918 + Schibsted Grotesk (.woff2)
│   └── images/                       # Studio photography (JPG/WebP)
└── src/
    ├── worker.mjs                    # Cloudflare Worker entry: routes /api/* to the handlers below
    └── api/
    ├── inquiry.mjs                   # /api/inquiry — contact form → email to owner (replaces Netlify Forms)
    ├── auth.mjs                      # /api/auth — login, session check, logout, rate limiting
    ├── publish.mjs                   # /api/publish — allow-listed JSON & image validation + atomic GitHub commit
    └── _lib/security.mjs             # Timing-safe password check, HMAC-SHA256 cookies, CSRF & image magic-byte validation
```

---

## Owner Quick Guide (For Non-Technical Client)

1. Open your website and click **Owner** in the bottom-right footer (or go to `https://aava-floristi-web.<your-subdomain>.workers.dev/?edit=1`).
2. Enter your **Owner Password** and click **Unlock Editor**.
3. Edit directly on your live website:
   - **Change any text or price:** Click directly on a title, description, price, phone number, address, or opening hour and type.
   - **Edit English or Finnish:** Click **Editing: EN / FI** in the bottom bar to switch languages.
   - **Swap any photo:** Click **Change Photo** on any image and choose a photo from your phone or laptop (large phone photos are automatically compressed).
   - **Add or remove items:** Use **+ Add Flower or Plant Card**, **+ Add Spa Treatment**, or **Remove** right on the page.
   - **Seasonal Pop-up Campaign:** Click **Pop-up: ON / OFF** in the bottom bar to toggle the seasonal offer pop-up on or off and edit its photo and text live.
4. Click **Save & Publish**. Wait ~20 seconds and refresh — your live site updates automatically.
5. Click **Exit** when finished to sign out.

---

## Cloudflare Deployment & Secrets

Hosted on **Cloudflare Workers with Static Assets** (free plan). Static files are served from the edge; only `/api/*` runs the Worker (`src/worker.mjs`). Requires Node.js 22.12+ (see `.nvmrc`).

1. **Connect Git (auto-deploy):** Cloudflare dashboard → **Workers & Pages → Create → Import a repository** → pick this repo and the deploy branch. Build command: *(none)*, deploy command: `npx wrangler deploy`. Every push (including owner edits from `/?edit=1`) redeploys automatically.
   - Or deploy by hand: `npm install && npx wrangler login && npm run deploy`.
2. Create a **Fine-grained GitHub Personal Access Token** scoped **only** to this repository with **Repository permissions → Contents: Read and write**.
3. Add secrets in **Worker → Settings → Variables and Secrets** (type *Secret*), or with `npx wrangler secret put NAME`:

| Key | Secret? | Description |
| :--- | :---: | :--- |
| `OWNER_PASSWORD` | Yes | Strong password used by the shop owner to unlock `?edit=1` |
| `SESSION_SECRET` | Yes | Random 32+ character string used to sign session cookies |
| `GITHUB_TOKEN` | Yes | Fine-grained GitHub token (`Contents: Read and write` on this repo only) |
| `GITHUB_REPO` | No | Set in `wrangler.jsonc` → `vars` |
| `GITHUB_BRANCH` | No | Set in `wrangler.jsonc` → `vars` (must match the branch Cloudflare deploys) |

Google Calendar and Resend keys (below) are added the same way. Plain `vars` live in `wrangler.jsonc`; a deploy overwrites dashboard-only plain variables, so keep those in the file.

---

## Direct Web Booking Setup (€0/month, 0% Commission — Replacing Timma)

The website includes a native multi-staff booking engine powered by **Cloudflare Workers + Google Calendar API** (`src/api/availability.mjs`, `book.mjs`, `cancel-booking.mjs`, `admin-bookings.mjs`) and optional **Resend** confirmation emails.

Until Google Calendar keys are added, the booking widget safely captures appointments through the **inquiry email (`/api/inquiry`) + WhatsApp** so zero bookings are lost. Once you add the keys below, real-time busy/free slots and automatic Google Calendar booking activate immediately:

1. **Create a free Google Cloud Service Account** (no billing card required):
   - Go to [Google Cloud Console](https://console.cloud.google.com/) → create a project (e.g. `aava-booking`) → **APIs & Services → Library** → enable **Google Calendar API**.
   - Go to **IAM & Admin → Service Accounts → Create Service Account** → open it → **Keys → Add Key → Create new key (JSON)**.
   - Copy `client_email` (`GOOGLE_SERVICE_ACCOUNT_EMAIL`) and `private_key` (`GOOGLE_PRIVATE_KEY`).
2. **Share the Salon Google Calendar(s) with that Service Account email**:
   - In Google Calendar on the web, create one calendar for the salon (or one per staff member: Anna, Hedi, Sona, Harjoittelija) → **Settings and sharing → Share with specific people** → paste `client_email` with permission **Make changes to events**.
   - Scroll to **Integrate calendar** and copy the **Calendar ID** into `GOOGLE_CALENDAR_ID` (plus optional `GCAL_ID_ANNA`, `GCAL_ID_HEDI`, `GCAL_ID_SONA`, `GCAL_ID_INTERN` for parallel simultaneous bookings).
3. **Optional Confirmation Emails (Resend — Free up to 3,000 emails/month)**:
   - Sign up at [resend.com](https://resend.com/), verify the salon domain, and set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `OWNER_BOOKING_EMAIL` as Cloudflare secrets. The same keys power website inquiry emails (`/api/inquiry`); without them the contact form shows a "call or WhatsApp us" message.
   - Customers automatically receive bilingual EN/FI confirmation emails with an `.ics` calendar invite and a signed 12-hour self-service cancellation link.
4. **Daily Owner Workflow**:
   - New web bookings appear instantly in her phone's **Google Calendar** app (and inside `/?edit=1` → **Bookings**).
   - To block vacation, breaks, or walk-in clients, she simply adds a normal event in Google Calendar — those times disappear from the website automatically!

---

## Security Model

- **Secrets stay server-side:** `OWNER_PASSWORD`, `SESSION_SECRET`, and `GITHUB_TOKEN` live strictly inside Cloudflare's encrypted Worker secrets and are never sent to the browser.
- **Brute-force & CSRF protection:** Login uses constant-time SHA-256 comparison, a 350ms failed-attempt delay, per-IP rate limiting (6 failed attempts per 15-minute window), and same-origin checks.
- **Signed `HttpOnly` sessions:** Auth cookies use HMAC-SHA256 signatures, expire after 8 hours, and carry `HttpOnly; Secure; SameSite=Strict`.
- **Strict write allow-list:** `/api/publish` only allows writing to the 5 JSON files in `data/` and validated images (`<= 2.5 MB`, verified JPEG/PNG/WebP magic bytes) in `assets/images/`. It can never modify HTML, CSS, JS, or Functions.
- **Instant rollback:** Every owner publish creates a single atomic Git commit. Revert any unwanted change anytime with `git revert <commit-sha> && git push`.

---

## Local Preview & Testing

- **Offline preview:** Double-click `index.html` in any browser (uses `assets/content-fallback.js`). Append `?edit=1` to test the visual editor in Local Preview Mode without hitting the server.
- **Full local preview (site + API):** Copy `.env.example` to `.dev.vars`, fill in your values, then `npm install` and `npm run dev` → http://localhost:8787. `npm run check` does a dry-run build.

---

## Pre-Launch Checklist

- [ ] Replace `[Insert Street Address Here]` / `[Lisää katuosoite tähän]` in `data/shop.json` (or via Edit Mode) with the real street address and postcode.
- [ ] Replace `+358 40 123 4567` with the real shop phone / WhatsApp number.
- [ ] Set a strong owner passphrase in `OWNER_PASSWORD` (14+ characters) before handing over to the client.
- [ ] Switch the GitHub repository visibility to **Private** (Cloudflare deploys private repos on the free tier).
- [ ] Add the client's `.fi` domain as a **Custom Domain** on the Worker (copy Resend's DNS records across first if DNS moves to Cloudflare).
- [ ] Set `RESEND_API_KEY` + `OWNER_BOOKING_EMAIL` so contact-form inquiries reach the owner.
