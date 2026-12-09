# Code Map — Aava Floristi & Spa (`redesign-v5`)

A visual guide to every folder, file, data flow, and API route in this project so any developer (or technical collaborator) can understand and maintain the site in minutes.

---

## 1. Directory Structure

```text
AavaFloristi/
├── site/                                # 🌐 THE WEBSITE: the only folder Cloudflare uploads. Folder path = URL.
│   ├── index.html                       # Home page served at / (Flowers, Spa Menu, 2-in-1 Gift Card, Story, Visit + Maps + Timma)
│   ├── nails/
│   │   └── index.html                   # Nails & Spa Lookbook served at /nails/ (8 looks + full treatment menu)
│   ├── assets/
│   │   ├── css/
│   │   │   ├── styles.css               # Main site styles (Nordic Evening Conservatory default + Daylight toggle)
│   │   │   └── editor.css               # Owner Visual Editor styles (lazy-loaded ONLY when ?edit=1)
│   │   ├── js/
│   │   │   ├── app.js                   # Core UI controller (EN/FI/VI i18n, data/*.json hydration, 10% offer, Timma, WhatsApp, Maps, inquiry form)
│   │   │   ├── motion.js                # Self-hosted GSAP 3.13 animations (respects prefers-reduced-motion & ?edit=1)
│   │   │   ├── editor.js                # On-Page Owner Visual Editor + Canvas photo compressor (lazy-loaded ONLY on ?edit=1)
│   │   │   └── content-fallback.js      # Offline file:// mirror of data/*.json
│   │   ├── fonts/                       # Self-hosted Brygada 1918 + Schibsted Grotesk (.woff2 + folio-fonts.css)
│   │   ├── images/
│   │   │   ├── flowers/                 # Bouquets, tulips, plants, gift ceramics, celebrations, Christmas campaign
│   │   │   ├── nails/                   # 7 nail & pedicure lookbook photos
│   │   │   ├── studio/                  # Spa treatment room + boutique interior story photo
│   │   │   └── uploads/                 # Created automatically when the owner uploads new photos via /?edit=1
│   │   └── vendor/
│   │       └── gsap/                    # Self-hosted GSAP 3.13 (gsap, ScrollTrigger, Flip, ScrollToPlugin)
│   ├── data/                            # Editable trilingual (EN / FI / VI) content, served at /data/*.json
│   │   ├── shop.json                    # Phone, WhatsApp number, Timma URL/embed, Google Maps query, address, ratings, opening hours
│   │   ├── campaign.json                # Designer-managed seasonal offers (activeCampaign, discountPercent: 10, hero banner & pop-up)
│   │   ├── flowers.json                 # Hero floral tabs + filterable Flower & Plant showcase cards
│   │   ├── spa.json                     # 7 Timma treatment categories (58 services + 7 nail add-ons) + 8-photo lookbook gallery
│   │   └── gift-story.json              # 2-in-1 Gift Card calculator options (€) + Our Story photo
│   ├── _headers                         # Security & cache headers for static files
│   └── _redirects                       # /nails.html -> /nails/ 301 redirect
│
├── worker/                              # ⚙️ SERVER CODE: Cloudflare Worker (runs ONLY on /api/*)
│   ├── worker.mjs                       # Worker entry point: routes /api/*, applies security headers, 301 /nails.html -> /nails/
│   └── api/
│       ├── auth.mjs                     # GET/POST/DELETE /api/auth — owner password login & 8h HttpOnly HMAC cookie
│       ├── publish.mjs                  # POST /api/publish — validates allow-listed JSON & photos, creates 1 atomic GitHub commit
│       ├── inquiry.mjs                  # POST /api/inquiry — flower & gift card message form -> Resend email to owner
│       └── _lib/
│           ├── security.mjs             # SITE_DIR, env reader, timing-safe password check, HMAC sessions, CSRF, rate limits, image validation
│           └── mailer.mjs               # Resend API email sender for /api/inquiry
│
├── docs/
│   └── client-overview.html             # Plain-language client handover overview (not online)
│
├── AGENTS.md                            # 🤖 Rules for every AI agent (CLAUDE.md just imports it)
├── CODE_MAP.md                          # This file
├── README.md                            # Setup, Cloudflare deployment, secrets & owner guide
├── LOG.md                               # Chronological changelog by date
├── PRODUCT.md                           # Product scope, brand commitments & content truth
├── DESIGN.md                            # Visual tokens & design system specification
├── wrangler.jsonc                       # Cloudflare config: main = worker/worker.mjs, assets = site/
├── .pages.yml                           # Optional Pages CMS schema (points at site/data, site/assets/images)
└── .env.example                         # Local .dev.vars / Cloudflare runtime secret template
```

---

## 2. How Requests & Data Flow

```text
Normal Visitor
  ├── GET / or /nails/             ──► Cloudflare Static Assets (edge CDN, 0 KB editor code)
  │     └── Loads data/*.json      ──► assets/js/app.js renders EN / FI / VI UI
  ├── Click "Book on Timma"        ──► Opens timmaUrl (or inline varaa.timma.fi iframe if timmaEmbedUrl set)
  ├── Click Flower "WhatsApp"      ──► Opens wa.me/<whatsappNumber> with pre-filled item / Gift Card message
  ├── View Location                ──► Embedded Google Map + Google Maps directions link (from data/shop.json)
  └── Submit Flower Message Form   ──► POST /api/inquiry ──► worker/api/inquiry.mjs ──► Resend API ──► OWNER_BOOKING_EMAIL

Shop Owner (/?edit=1 or /nails/?edit=1)
  ├── assets/js/app.js lazy-loads assets/css/editor.css + assets/js/editor.js
  ├── Sign in                      ──► POST /api/auth    ──► worker/api/auth.mjs (sets signed HttpOnly cookie)
  ├── Edit text (EN/FI/VI) & photo ──► Browser memory only (Canvas shrinks photos to <=1400px JPEG)
  └── Click "Save & Publish"       ──► POST /api/publish ──► worker/api/publish.mjs
                                            │
                                            ▼ (1 atomic commit via GitHub Git Data API)
                                     GitHub (redesign-v5)
                                            │
                                            ▼ (Auto-deploy in ~20s via Cloudflare Workers Builds)
                                     Live Cloudflare Worker
```

---

## 3. Quick Lookup — "Where Do I Change X?"

| What you want to change | File(s) to edit | Notes |
| :--- | :--- | :--- |
| **Prices, service names, or flower cards** | `site/data/spa.json`, `site/data/flowers.json`, `site/data/gift-story.json` | Owner can also edit live at `/?edit=1` without touching code. |
| **10% Puistola 1-Year & Christmas discount** | `site/data/campaign.json` | Change `discountPercent` (e.g. `10` → `0`) or switch `activeCampaign` to `"none"` / `"seasonal-default"` to turn off automatically everywhere. |
| **Store address, Google Maps pin, phone, WhatsApp, hours, or Timma URL** | `site/data/shop.json` | Set `timmaEmbedUrl` to a `https://varaa.timma.fi/...` URL to embed Timma inline. |
| **Add or update EN / FI / VI text** | `site/data/*.json` + `data-en` / `data-fi` / `data-vi` attributes in `site/index.html`, `site/nails/index.html` + `UI_COPY` in `site/assets/js/app.js` | Language choice persists in `localStorage` (`aava-lang`) and supports `?lang=en|fi|vi`. |
| **Colors, fonts, spacing, or layout** | `site/assets/css/styles.css` (`:root` and `[data-theme="light"]`) | Self-hosted fonts live in `site/assets/fonts/`. |
| **Animations & scroll effects** | `site/assets/js/motion.js` | Automatically disabled for `prefers-reduced-motion` and `?edit=1`. |
| **Add a new API endpoint** | `worker/api/<name>.mjs` + register in `ROUTES` inside `worker/worker.mjs` | Only `/api/*` hits the Worker (`run_worker_first` in `wrangler.jsonc`). |
| **Change deploy branch or Worker vars** | `wrangler.jsonc` (`vars.GITHUB_BRANCH`) + Cloudflare Dashboard → Build trigger | Both must point to the same Git branch. |
| **Change password, GitHub token, or inquiry email** | Cloudflare Dashboard → `aava-floristi-web` → **Settings → Variables and Secrets** | Must be **Worker runtime secrets**, never Build variables. |

---

## 4. API Endpoints (`worker/worker.mjs`)

| Route | Methods | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/auth` | `GET`, `POST`, `DELETE` | Public (`POST` checks `OWNER_PASSWORD`) | Session check, login (sets 8h HMAC cookie), logout. |
| `/api/publish` | `POST` | Signed owner cookie + CSRF | Validates allow-listed `data/*.json` (4 files; never `campaign.json`) & images, commits them to `site/data/` and `site/assets/images/uploads/` on GitHub. |
| `/api/inquiry` | `POST` | Public (same-origin + honeypot + rate limit) | Sends optional flower/gift form message to `OWNER_BOOKING_EMAIL` via Resend. |
| `/nails.html` | `GET` | Public | 301 permanent redirect to `/nails/` (preserves query parameters like `?edit=1`). |

---

## 5. Runtime Secrets & Bindings

| Name | Where Defined | Required? | Purpose |
| :--- | :--- | :---: | :--- |
| `ASSETS` | `wrangler.jsonc` | Yes | Static asset fetcher binding. |
| `GITHUB_REPO` | `wrangler.jsonc` → `vars` | Yes | Target GitHub repo (`Notahuman1998/aava-floristi-web`). |
| `GITHUB_BRANCH` | `wrangler.jsonc` → `vars` | Yes | Target Git branch (`redesign-v5`). |
| `OWNER_PASSWORD` | Cloudflare Worker Secret | Yes (for `?edit=1`) | Password to unlock Owner Edit Mode. |
| `SESSION_SECRET` | Cloudflare Worker Secret | Yes (for `?edit=1`) | 64-char random hex string signing `aava_owner_session` cookies. |
| `GITHUB_TOKEN` | Cloudflare Worker Secret | Yes (for Publish) | Fine-grained GitHub PAT (`Contents: Read and write` on this repo only). |
| `RESEND_API_KEY` | Cloudflare Worker Secret | Optional | Resend API key powering `/api/inquiry` emails. |
| `OWNER_BOOKING_EMAIL` | Cloudflare Worker Secret | Optional | Recipient email for `/api/inquiry` submissions. |
| `RESEND_FROM_EMAIL` | Cloudflare Worker Secret | Optional | Verified sender address (defaults to `onboarding@resend.dev` for testing). |
