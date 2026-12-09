# Aava Floristi & Spa — Studio Menu Folio Website

Bilingual (`EN` / `FI`) boutique website for **Aava Floristi & Spa** (`Tmi - Trian`, Est. 2016 in Puistola, Helsinki) — a 2-in-1 fresh flower boutique and quiet nail, spa, and kahvi studio.

Built as a fast, zero-framework static site (`HTML` / `CSS` / `JS`) with **data-driven JSON content**, a built-in **On-Page Owner Visual Editor** backed by **Cloudflare Workers + GitHub**, **Timma** online booking for nails & spa, **in-store + WhatsApp** ordering for flowers & 2-in-1 Gift Cards, a Resend-powered `/api/inquiry` endpoint for optional web messages, and optional **Pages CMS** support.

---

## Architecture Overview

```text
Visitor Browser (Normal Visit)
  └── index.html / nails.html + assets/styles.css + assets/app.js + data/*.json
        ├── Nails & Spa bookings  ──► Timma (timmaUrl / optional varaa.timma.fi embed)
        ├── Flowers & Gift Cards  ──► In-store (Puistolantori 1) + pre-filled WhatsApp
        └── Optional message form ──► POST /api/inquiry ──► src/api/inquiry.mjs (Resend)
        (0 KB of editor code loaded; fast static CDN delivery on Cloudflare)

Owner Browser (Visit /?edit=1 or click "Owner" in footer)
  └── Lazy-loads assets/editor.css + assets/editor.js
        ├── POST /api/auth    ──► src/api/auth.mjs    (Verifies OWNER_PASSWORD, sets HttpOnly signed cookie)
        └── POST /api/publish ──► src/api/publish.mjs (Validates allow-listed JSON + images, creates 1 atomic GitHub commit)
                                        │
                                        ▼
                                 GitHub Repository (redesign-v5)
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
| `redesign-v4` | Archived prototype with 7-section menu, GSAP 3.13, and custom Google Calendar booking engine |
| `redesign-v5` | **Active version** — Clean production focus: Timma-first nail & spa booking, in-store + WhatsApp flower & gift ordering, GSAP 3.13 motion, and streamlined Cloudflare Workers backend (custom booking removed to build separately later) |

Switch branches anytime to compare or inspect archived work:
```bash
git checkout redesign-v5 # active version (Timma + in-store/WhatsApp flowers)
git checkout redesign-v4 # archived custom Google Calendar booking prototype
```

---

## Project Structure

```text
AavaFloristi/
├── index.html                        # Bilingual main page, floral showcase, 7-section spa menu, 2-in-1 Gift Card, Timma & WhatsApp panel
├── nails.html                        # Dedicated Nails, Pedicure & Quiet Spa Lookbook (8 looks + synced treatment menu)
├── wrangler.jsonc                    # Cloudflare Worker config (static assets + /api/* Worker, nodejs_compat, logs & traces)
├── _headers                          # Security & cache headers for static files
├── .assetsignore                     # Files never served publicly (src/, docs, config, scratch, node_modules)
├── .pages.yml                        # Optional Pages CMS schema mapped to data/*.json and assets/images
├── .env.example                      # Template of required secrets (copy to .dev.vars for local dev)
├── PRODUCT.md                        # Product truth, audience, and content boundaries
├── DESIGN.md                         # Nordic Evening Conservatory design tokens and rules
├── LOG.md                            # Chronological changelog by date
├── data/                             # Editable bilingual JSON data files
│   ├── campaign.json                 # Designer-managed seasonal Campaign Banner & Pop-up presets
│   ├── shop.json                     # Phone, WhatsApp number, Timma URL/embed, Helsinki address, Google/Timma rating, hours
│   ├── flowers.json                  # Opening folio tabs + filterable Flower & Plant showcase cards
│   ├── spa.json                      # 7-section Timma service catalog (58 treatments + 7 nail add-ons) + 8-look gallery
│   └── gift-story.json               # 2-in-1 Gift Card options (€) + Our Story boutique photo
├── assets/
│   ├── styles.css                    # Nordic Evening Conservatory + Daylight toggle styles
│   ├── app.js                        # Dynamic JSON loader, EN/FI toggle, live Helsinki hours, Timma & WhatsApp links, Gift Card builder
│   ├── motion.js                     # Self-hosted GSAP 3.13 + ScrollTrigger + Flip + ScrollToPlugin choreography
│   ├── content-fallback.js           # Offline fallback mirror of data/*.json for double-clicking index.html via file://
│   ├── editor.css                    # On-Page Visual Editor styles (lazy-loaded only on ?edit=1)
│   ├── editor.js                     # On-Page Visual Editor controller + client-side Canvas photo resizer/compressor
│   ├── vendor/gsap/                  # Self-hosted GSAP 3.13 scripts
│   ├── fonts/                        # Self-hosted Brygada 1918 + Schibsted Grotesk (.woff2)
│   └── images/                       # 15 studio photographs (JPG)
└── src/
    ├── worker.mjs                    # Cloudflare Worker entry: routes /api/* and applies security + no-store headers
    └── api/
        ├── auth.mjs                  # /api/auth — login, session check, logout, rate limiting
        ├── publish.mjs               # /api/publish — allow-listed JSON & image validation + atomic GitHub commit
        ├── inquiry.mjs               # /api/inquiry — optional flower & gift card message form -> Resend email to owner
        └── _lib/
            ├── security.mjs          # Timing-safe password check, HMAC-SHA256 cookies, CSRF & image magic-byte validation
            └── mailer.mjs            # Resend email helper for /api/inquiry
```

---

## Owner Quick Guide (For Non-Technical Client)

1. Open your website and click **Owner** in the bottom-right footer (or visit `/?edit=1`).
2. Enter your **Owner Password** and click **Unlock Editor**.
3. Edit directly on your live website:
   - **Change any text or price:** Click directly on a title, description, price, phone number, address, or opening hour and type.
   - **Edit English or Finnish:** Click **Editing: EN / FI** in the bottom bar to switch languages.
   - **Swap any photo:** Click **Change Photo** on any image and choose a photo from your phone or laptop (large phone photos are automatically compressed).
   - **Add or remove items:** Use **+ Add Flower or Plant Card**, **+ Add Spa Treatment**, or **Remove** right on the page.
4. Click **Save & Publish**. Wait ~20 seconds and refresh — your live site updates automatically.
5. Click **Exit** when finished to sign out.

---

## Nail & Spa Booking (Timma) + Flower Orders (In-Store & WhatsApp)

- **Nails, Pedicure, Head Spa & Massage:** All treatment buttons and the `#visit` booking tab direct visitors to `timmaUrl` in `data/shop.json` (`https://timma.fi/yritys/aava-floristi-sincere-9-master`).
  - **Optional embedded Timma calendar:** To display Timma's booking calendar directly inside `#visit`, copy the `https://varaa.timma.fi/...` embed URL from **Timma Pro → Yritys → Tiedot → Upota** into `timmaEmbedUrl` in `data/shop.json`.
- **Flowers, Houseplants & 2-in-1 Gift Cards:** Visitors can walk into the store at `Puistolantori 1, 00760 Helsinki (Puistola)` or tap any **WhatsApp** button (pre-filled with the chosen bouquet, houseplant, custom order, or 2-in-1 Gift Card total) linked to `whatsappNumber` in `data/shop.json`.
- **Optional Flower Message Form (`/api/inquiry`):** Visitors without WhatsApp can use the message form under the **Flowers & Gift Cards** tab; add `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `OWNER_BOOKING_EMAIL` as Cloudflare Worker secrets to deliver submissions to the owner's email.

---

## Cloudflare Deployment & Secrets

Hosted on **Cloudflare Workers with Static Assets** (free plan). Static files serve from the edge; only `/api/*` runs the Worker (`src/worker.mjs`). Requires Node.js 22.12+ (see `.nvmrc`).

1. **Connect Git (auto-deploy):** Cloudflare dashboard → **Workers & Pages → `aava-floristi-web` → Settings → Build** → set deploy branch to `redesign-v5`, build command *(none)*, deploy command `npx wrangler deploy`.
   - Or deploy manually: `npm install && npx wrangler login && npm run deploy`.
2. Create a **Fine-grained GitHub Personal Access Token** scoped **only** to `Notahuman1998/aava-floristi-web` with **Repository permissions → Contents: Read and write**.
3. Add **runtime secrets** under **Worker → Settings → Variables and Secrets** *(top-level Worker settings — **not** Build variables!)*, or via CLI with `npx wrangler secret put NAME`:

| Key | Secret? | Description |
| :--- | :---: | :--- |
| `OWNER_PASSWORD` | Yes | Strong password used by the shop owner to unlock `/?edit=1` |
| `SESSION_SECRET` | Yes | Random 64-char hex string (`openssl rand -hex 32`) used to sign session cookies |
| `GITHUB_TOKEN` | Yes | Fine-grained GitHub token (`Contents: Read and write` on this repo only) |
| `RESEND_API_KEY` | Yes | Optional — Resend API key for `/api/inquiry` flower & gift messages |
| `RESEND_FROM_EMAIL` | Yes | Optional — verified sender address for Resend |
| `OWNER_BOOKING_EMAIL` | Yes | Optional — owner email receiving `/api/inquiry` messages |
| `GITHUB_REPO` | No | Set in `wrangler.jsonc` → `vars` |
| `GITHUB_BRANCH` | No | Set in `wrangler.jsonc` → `vars` (`redesign-v5`; must match Cloudflare's deploy branch) |

---

## Security Model

- **Secrets stay server-side:** `OWNER_PASSWORD`, `SESSION_SECRET`, `GITHUB_TOKEN`, and Resend keys live strictly inside Cloudflare's encrypted Worker runtime secrets and are never exposed to the browser.
- **Brute-force & CSRF protection:** Login uses constant-time SHA-256 comparison, a 350ms failed-attempt delay, per-IP rate limiting, and same-origin checks.
- **Signed `HttpOnly` sessions:** Auth cookies use HMAC-SHA256 signatures, expire after 8 hours, and carry `HttpOnly; Secure; SameSite=Strict`.
- **Strict write allow-list:** `/api/publish` only allows writing to the 4 everyday JSON files in `data/` (`shop.json`, `flowers.json`, `spa.json`, `gift-story.json`) and validated images (`<= 2.5 MB`, verified JPEG/PNG/WebP magic bytes) in `assets/images/`. It can never modify `campaign.json`, HTML, CSS, JS, or Worker code.
- **Instant rollback:** Every owner publish creates a single atomic Git commit. Revert any unwanted change anytime with `git revert <commit-sha> && git push`.

---

## Local Preview & Testing

- **Offline preview:** Double-click `index.html` in any browser (uses `assets/content-fallback.js`). Append `?edit=1` to test the visual editor in Local Preview Mode without hitting the server.
- **Full local preview (site + API):** Copy `.env.example` to `.dev.vars`, fill in your values, then `npm install` and `npm run dev` → http://localhost:8787. `npm run check` performs a dry-run bundle check.

---

## Pre-Launch Checklist

- [ ] Confirm street address (`Puistolantori 1, 00760 Helsinki`), phone/WhatsApp (`+358 41 319 1686`), and Timma URL in `data/shop.json`.
- [ ] Optional: paste Timma Pro's `varaa.timma.fi` embed URL into `timmaEmbedUrl` in `data/shop.json` if you want the calendar embedded inline.
- [ ] Point Cloudflare Workers Git trigger to branch `redesign-v5`.
- [ ] Set `OWNER_PASSWORD`, `SESSION_SECRET`, and `GITHUB_TOKEN` under **Worker → Settings → Variables and Secrets** (runtime secrets, not Build variables).
- [ ] Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `OWNER_BOOKING_EMAIL` if you want the optional flower/gift message form delivered by email.
- [ ] Switch the GitHub repository visibility to **Private** (Cloudflare deploys private repos on the free tier).
- [ ] Add the client's `.fi` domain as a **Custom Domain** on the Worker.
