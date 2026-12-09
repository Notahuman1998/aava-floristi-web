# Aava Floristi & Spa — Studio Menu Folio Website

Trilingual (**English `EN` / Finnish `FI` / Vietnamese `VI`**) boutique website for **Aava Floristi & Spa** (`Tmi - Trian`, Est. 2016 in Finland · celebrating 1 year in Puistola, Helsinki) — a 2-in-1 fresh flower boutique and quiet nail, spa, and kahvi studio.

Built as a fast, zero-framework static site (`HTML` / `CSS` / `JS`) with **data-driven JSON content**, a built-in **On-Page Owner Visual Editor** backed by **Cloudflare Workers + GitHub**, **Timma** online booking for nails & spa, **in-store + WhatsApp** ordering for flowers & 2-in-1 Gift Cards, embedded **Google Maps**, a data-driven **10% holiday/anniversary campaign system**, and a Resend-powered `/api/inquiry` endpoint.

> **New to this codebase?** Start with **[CODE_MAP.md](./CODE_MAP.md)** for a complete directory tree, data-flow diagram, and "Where do I change X?" lookup table.

---

## Git Branches

| Branch | Purpose |
| :--- | :--- |
| `master` | Original pre-redesign baseline (`c64b7ee`) |
| `redesign` | Version 1 Nordic Atelier redesign (`19ca572`) |
| `redesign-v2` | Studio Menu Folio v2 + `data/*.json` + Pages CMS + Owner Visual Editor |
| `redesign-v3` | Nordic Evening Conservatory redesign + dedicated Nail Lookbook |
| `redesign-v4` | Archived prototype with custom Google Calendar booking engine |
| `redesign-v5` | **Active version** — Clean feature folder structure (`nails/`, `assets/css/`, `assets/js/`, `assets/images/{flowers,nails,studio}/`), **EN / FI / VI** languages, **10% 1 Year in Puistola & Christmas** campaign, **Google Maps**, Timma nail/spa booking, and in-store + WhatsApp flower ordering |

---

## Owner Quick Guide (For Non-Technical Client)

1. Open your website and click **Owner** in the bottom-right footer (or visit `/?edit=1` or `/nails/?edit=1`).
2. Enter your **Owner Password** and click **Unlock Editor**.
3. Edit directly on your live website:
   - **Change any text or price:** Click directly on a title, description, price, phone number, address, or opening hour and type.
   - **Switch languages (`EN` / `FI` / `VI`):** Click **Editing: EN / FI / VI** in the bottom bar.
   - **Swap any photo:** Click **Change Photo** on any image and pick a photo from your phone or laptop (large phone photos are automatically compressed and saved to `site/assets/images/uploads/`).
   - **Add or remove items:** Use **+ Add Flower or Plant Card**, **+ Add Spa Treatment**, or **Remove** right on the page.
4. Click **Save & Publish**. Wait ~20 seconds and refresh — your live site updates automatically.
5. Click **Exit** when finished to sign out.

---

## Cloudflare Deployment & Secrets

Hosted on **Cloudflare Workers with Static Assets** (free tier). Static files serve directly from the edge; only `/api/*` (and `/nails.html` → `/nails/` redirect) runs `worker/worker.mjs`. Only the `site/` folder is uploaded as the public website; everything else stays private. Requires Node.js 22.12+ (see `.nvmrc`).

1. **Git Auto-Deploy:** Cloudflare Dashboard → **Workers & Pages → `aava-floristi-web` → Settings → Build** → set branch to `redesign-v5`, build command *(none)*, deploy command `npx wrangler deploy`.
   - Or deploy manually: `npm install && npx wrangler login && npm run deploy`.
2. **Runtime Secrets:** Add under **Worker → Settings → Variables and Secrets** *(top-level Worker settings — **not** under Build variables!)*, or via `npx wrangler secret put NAME`:

| Key | Secret? | Description |
| :--- | :---: | :--- |
| `OWNER_PASSWORD` | Yes | Strong password to unlock `/?edit=1` |
| `SESSION_SECRET` | Yes | Random 64-char hex string (`openssl rand -hex 32`) for HMAC session cookies |
| `GITHUB_TOKEN` | Yes | Fine-grained GitHub PAT (`Contents: Read and write` on `Notahuman1998/aava-floristi-web` only) |
| `RESEND_API_KEY` | Yes | Optional — Resend API key for `/api/inquiry` emails (free up to 3,000/month) |
| `OWNER_BOOKING_EMAIL` | Yes | Optional — recipient email for `/api/inquiry` submissions |
| `RESEND_FROM_EMAIL` | Yes | Optional — verified sender address (leave blank to use Resend's `onboarding@resend.dev` when testing with your own Resend account email) |
| `GITHUB_REPO` | No | Set in `wrangler.jsonc` → `vars` |
| `GITHUB_BRANCH` | No | Set in `wrangler.jsonc` → `vars` (`redesign-v5`) |

---

## Testing the Contact Form (`/api/inquiry`) with Resend (Free, 2 Minutes)

1. Create a free account at [resend.com](https://resend.com/) using your test email (e.g. `huyhoang.notahuman@gmail.com`).
2. Create an API key (`re_...`).
3. Add **`RESEND_API_KEY`** and **`OWNER_BOOKING_EMAIL`** (`huyhoang.notahuman@gmail.com`) under **Worker → Settings → Variables and Secrets** and click **Deploy** (leave `RESEND_FROM_EMAIL` unset for sandbox testing).
4. Submit the **Flowers & Gift Cards** message form on your live site — it will arrive in your inbox immediately.
5. Before handing over to the client, verify the client's `.fi` domain in Resend, set `RESEND_FROM_EMAIL`, and switch `OWNER_BOOKING_EMAIL` to the owner's email.

---

## Local Preview & Testing

- **Offline preview:** Double-click `site/index.html` or `site/nails/index.html` (uses `site/assets/js/content-fallback.js`).
- **Full local preview (site + API):** Copy `.env.example` to `.dev.vars`, fill in your values, then `npm install && npm run dev` → `http://localhost:8787`. Run `npm run check` for a Wrangler dry-run check.
