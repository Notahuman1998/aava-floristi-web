# Change Log

All notable changes to the **Aava Floristi & Spa** website are recorded here in reverse chronological order by date.

---

## 2026-12-13

### New opening hours, discount-free Christmas campaign & Vietnamese takeaway food (`task/hours-christmas-food`)
- Updated opening hours to **Mon–Fri 09:00 - 20:00** and **Sat–Sun 09:00 - 21:00** in `site/data/shop.json` (and header fallbacks on both pages), updating both the Visit hours table and the live "Open today" status automatically.
- Removed the **10% Christmas discount** everywhere (`discountPercent: 0` in `site/data/campaign.json`) while keeping the warm "1 Year in Puistola & Christmas" banner and pop-up active for Christmas bouquets, houseplants and 2-in-1 gift cards. The crossed-out Gift Card price, `-10 %` pill and Spa service menu offer bar now stay hidden automatically.
- Added a dedicated **Vietnamese Takeaway & Matcha** section (`#food`) on the home page (plus `Ruoka / Food / Món Việt` navigation links on both pages) backed by editable `site/data/food.json` in Finnish, English and Vietnamese:
  - 5 takeaway items with no prices shown for now: **Pho-keitto**, **Vietnamilainen patonki (Bánh mì)**, **Kesärullat & kevätrullat** *(Tofu · Katkarapu · Vegaaninen)*, **Vietnamilaiset salaatit**, and **Matcha**, each with a pre-filled WhatsApp takeaway order button.
  - 3 generated Nordic-editorial food and matcha photos (`site/assets/images/food/pho-soup.jpg`, `rolls-banh-mi.jpg`, `matcha-salad.jpg`).
  - Wired `data/food.json` into Owner Edit Mode (`/?edit=1`, `worker/api/_lib/security.mjs`, `site/assets/js/editor.js`), GSAP motion (`site/assets/js/motion.js`), `CODE_MAP.md` and `site/assets/js/content-fallback.js`.

## 2026-12-10

### Gentler, warmer motion (`task/motion`)
- New opening on both pages: the pink and candle light slowly warms up, the headline comes into focus word by word out of a soft blur, and the main photo opens like a flower from a soft oval. About 1.5 s, then still.
- Scrolling: section titles come into focus instead of sliding up; the story and spa photos bloom open the same way; flower and nail cards rise softly while their photo settles.
- The light in the hero keeps breathing very slowly (pauses when you scroll away).
- Hover on a card no longer moves it; a soft pink glow gathers under it instead.
- Visitors who turn on "reduce motion" get short gentle fades only. On a slow connection the opening is skipped so nothing disappears and replays. Edit mode stays without motion.

### Softer, warmer look (`task/soft-feel`)
- Rounder everywhere: photos, cards and paper panels have 20 px corners; buttons, filters, tabs and chips are fully round.
- Soft depth instead of hard boxes: photos and cards float on a soft shadow with no thin outline, and lift a little on hover. The dashed "stitched" paper frame stays.
- Warmer evening colours: the dark background is a little lighter and warmer, with a faint pink glow top right and warm candle light bottom left of the hero. Day mode gets a soft blush glow too.
- Lighter headings: big titles are no longer bold, and the second line of the hero title is italic ("Kukkia, kynsiä / *ja hetki itselle.*"), in every language.
- The "-10 %" offer badge is now a round paper seal with an italic number instead of a heavy berry block.
- Design notes (`DESIGN.md`, `.impeccable/`) updated: new corner sizes, the Soft-Depth rule replaces Paper-Over-Shadow, light pools allowed, italic second line recorded as an owner decision.

### Smaller phone menu (`task/mobile-drawer`)
- The ☰ menu no longer covers the whole screen. It drops down as a compact panel that ends about halfway down the screen, with the page dimmed behind it.
- Smaller menu links (still 48 px tall, easy to tap), with the gift card or booking button, day/night switch and phone number right under them instead of at the bottom of the screen.
- Tap the dimmed page to close the menu (✕ and Esc still work). Opens with a short fade and slide; off for visitors who turn on reduced motion.

### Say each thing once (`task/taste-copy`)
- The -10 % offer now appears once per place it helps: banner, pop-up, gift card price and the spa price box. Removed the "Juhlatarjous" row in the Visit panel; the banner button now reads "Katso tarjous" like the other campaign presets.
- Payment methods: removed from the spa price list header and the story fact strip on the home page. They stay in the Visit panel and the story card. On the nails page the payment line now sits under "Palveluhinnasto" instead of floating on the right.
- Visit panel: removed the "Ajanvaraus: Timma" and "Aukioloajat" rows, which repeated the heading and the hours table beside it.
- One label per action: every "order a gift card" button reads "Tilaa lahjakortti" and every "order on WhatsApp" link reads "Tilaa WhatsAppilla" (EN / VI match). "Kysy WhatsAppilla" stays for questions about treatments. Unused text keys removed from `texts.json`.
- One dash style: ranges use a normal hyphen (45-60 min, 12-17 mm, 48€ - 87€).

## 2026-12-09

### Design notes cleanup (`task/impeccable-cleanup`)
- No change to the website. This only tidies the design notes that AI design tools read.
- `DESIGN.md` now points at the real file paths under `site/`, says EN / FI / VI (Finnish default) and mentions Owner Edit Mode instead of Pages CMS. It's now a short summary; the full version moved to `.impeccable/design-full.md`.
- Deleted `.impeccable/surfaces/index-html.md`, an old brief for a page path that no longer exists, which described an earlier design direction.
- Refreshed `.impeccable/design.json` to match: all 22 colours, the Vietnamese body font, and the rules and do's/don'ts copied from DESIGN.md. `impeccable doctor` now reports no issues.

### Phone and tablet polish (`task/polish-mobile`)
- Phone header: the menu button (☰) was pushed off the right edge on every phone. The header is now compact (smaller wordmark, EN FI VI without slashes), and the day/night switch moved into the menu on phones. It still sits in the header on tablet and desktop. Fits from 320 px up.
- Spa price list on phones: the price sits on its own line, then "Add to gift card" and "Book" side by side at equal width. Before, "Book" dropped alone onto a third line.
- Flower cards on tablets (and filtered views on desktop): a lone last card fills the row with its photo beside the text, so no half-empty row.
- Bigger touch areas (44 px) for the language buttons, menu button, offer banner ✕ and button, and the small text links. They look the same.

### Phone pop-up fits the screen, shorter Timma line (`task/mobile-popup-timma`)
- On phones the offer pop-up is narrower, with a shorter photo and slightly smaller text. It keeps a margin at the top and bottom and never grows taller than the screen. On very small phones it scrolls inside. Desktop is unchanged.
- Visit section: "Timma · 50 treatments across 7 categories" now reads just "Timma" (EN / FI / VI). Text key renamed to `visit.timma`. Offline mirror regenerated.

### Browser tab icon (`task/favicon`)
- New site icon: a cream serif "A" with the rose dot from the logo, on the dark pine colour. It shows in browser tabs, bookmarks and on an iPhone home screen.
- Files in `site/assets/images/icons/`, linked from both pages. This removes the favicon 404 error in the console.
- Editable vector source in `docs/brand/aava-icon.svg` (not online). Opens in Figma, Illustrator, Affinity or Inkscape. To change the icon, edit it there, export PNGs at 32, 192 and 180 px (180 without rounded corners), and replace the files in `site/assets/images/icons/`.

### Edit mode: switch pages without losing edits (`task/editor-page-switch`)
- The owner bar has a "Home | Nails & Spa" switch. In edit mode the menu links are editable text, so the owner had no way to reach the other page.
- Unsaved edits (texts, prices, new photos) go with you to the other page as a draft in the browser tab. Edit both pages, then press Save & Publish once.
- The draft is cleared on Publish, Discard and Exit. The editing language (EN / FI / VI) stays the same after switching.
- If many new photos fill the browser's storage, the bar asks you to publish first instead of losing them.

### Owner can edit every text (`redesign-v5`)
- New `site/data/texts.json` holds every fixed text in EN / FI / VI: 116 page texts, form placeholders, page titles, Google descriptions and 42 button labels and message templates (moved out of `app.js`). Templates use `{n}`, `{pct}`, `{title}` slots.
- HTML elements carry a key (`data-text`, `data-text-ph`) instead of `data-en/fi/vi`. Finnish text stays in the HTML as a no-JS backup. A script check confirmed all 138 texts read the same as before in all three languages.
- Edit mode: click any text to edit it, and double-click text on buttons. The new "All texts" toolbar panel lists everything with EN / FI / VI boxes and search, including campaign popup texts and texts that aren't clickable.
- The payment note (MobilePay…) is now editable too. Publishing accepts `texts.json` and `campaign.json` (`worker/api/_lib/security.mjs`). The panel only shows campaign texts. The discount % and on/off settings are still edited in the file.
- Language switch now also updates the page's Google description. Updated `CODE_MAP.md` (text guide, offline-mirror command).

### Language switch fix and flowers-only price strip (`redesign-v5`)
- The EN / FI / VI switch is marked `translate="no"`. Chrome's auto-translate was turning "FI" into "EN" on the Finnish page.
- The price strip under the hero on the flower page now lists only the five flower products (from `data/flowers.json`), with no nail or spa prices. In edit mode, the owner can edit each name and price there.
- The strip has its own color: a cream paper band on the dark theme and a dark band on the light theme, so it no longer blends into the flower section below. Laid out as an even grid.

### Finnish by default, Timma-matched menu, clearer offer banner (`task/fi-default-menu-fixes`)
- Finnish is now the default language. Only a click on EN / FI / VI is remembered (new `aava-lang-choice` key), so returning visitors also start in Finnish. The HTML itself is in Finnish, including titles and meta descriptions.
- New hero line: "Kukkia, kynsiä ja hetki itselle." (EN "Flowers, nails and a moment for yourself.", VI "Hoa tươi, bộ móng đẹp và chút thời gian cho riêng bạn.").
- Service menu now matches Timma: 7 categories, 50 services, Timma's order, prices and durations. Added Kasvohoito (65 €, 45 min). Removed the trainee category and the two Builder gel services that are no longer on Timma.
- The menu sits on a light paper panel with berry active tabs, so it no longer blends into the dark flower sections. The offer banner shows a large "-10 %" badge, with the offer name and how to claim it on separate lines.
- "Book on Timma" buttons now say "Varaa / Book / Đặt lịch". Removed the last em dashes from offer, WhatsApp and gift-card texts. Regenerated `content-fallback.js`.

### Vietnamese font fix and humanized copy in EN / FI / VI (`task/vi-font-and-copy`)
- Vietnamese text no longer mixes fonts inside words. Added Brygada 1918's Vietnamese subset, and VI body text now uses Be Vietnam Pro (documented in `DESIGN.md`). EN and FI fonts are unchanged.
- Rewrote 272 of 423 site texts with the humanizer checklist: removed em dashes, sales words and literal translations from English. Vietnamese uses the friendly "tiệm / bạn" voice. Fixed "bó tay" (10×), which means "I give up" in Vietnamese.
- Coffee is no longer described as free or "included" (waiting for the client to confirm). Parking is still "free".
- Prices, durations, service names, address, hours and offer rules are unchanged. Updated page titles and meta descriptions, and regenerated `content-fallback.js` from `data/*.json`.

### Remove Netlify leftovers and old branches (`task/remove-netlify`)
- Hosting is Cloudflare Workers only. Removed the last Netlify mentions from `PRODUCT.md` and `.gitignore`. Older entries below stay as history.
- Deleted old branches (`master`, `redesign`, `redesign-v2`, `redesign-v3`, `cloudflare-migration`). All of their work is already in `redesign-v5`. Kept `redesign-v4` (booking system, for later) and made `redesign-v5` the GitHub default branch.

### Split repo into `site/` (public website) and `worker/` (server code) (`task/site-worker-folders`)
- Moved `index.html`, `nails/`, `assets/`, `data/`, `_headers`, `_redirects` into `site/`, and renamed `src/` to `worker/`. All public URLs are unchanged.
- `wrangler.jsonc` now uploads only `site/`, so agent files, docs and config can never go online. Removed the now-unneeded `.assetsignore`.
- Owner editor publish (`/api/publish`) now commits to `site/data/*.json` and `site/assets/images/uploads/` through a new `SITE_DIR` constant in `worker/api/_lib/security.mjs`.
- Updated `.pages.yml`, `.impeccable/config.json`, `CODE_MAP.md`, `README.md` and `AGENTS.md` to the new paths.
- Added `AGENTS.md` (rules for every AI agent) and `CLAUDE.md` (imports it).

### Trilingual Support (EN / FI / VI), 10% Puistola 1-Year & Christmas Offer, Google Maps, Clean Folder Structure & Code Map (`redesign-v5`)
- Reorganized repository into clean, self-explanatory folders without breaking existing URLs:
  - Moved `nails.html` → `nails/index.html` (clean `/nails/` route + permanent 301 redirect from `/nails.html` via `_redirects` and `src/worker.mjs`).
  - Grouped assets into `assets/css/` (`styles.css`, `editor.css`), `assets/js/` (`app.js`, `motion.js`, `editor.js`, `content-fallback.js`), and `assets/images/{flowers,nails,studio}/` (owner uploads saved to `assets/images/uploads/`).
  - Moved `scratch/client-overview.html` → `docs/client-overview.html`, removed temporary `scratch/verify_ui.py`, and blocked `docs` from public static serving in `.assetsignore`.
- Added full **Vietnamese (`VI`)** language support alongside `EN` and `FI` across `index.html`, `nails/index.html`, `assets/js/app.js` (`EN / FI / VI` switcher + `?lang=vi`), `assets/js/editor.js` (`EN → FI → VI` cycle in Owner Edit Mode), and all 5 `data/*.json` files (all 58 services, 7 nail add-ons, 8 lookbook looks, floral showcase, Gift Card options, hours, and campaign presets).
- Added the **1 Year in Puistola & Christmas — 10% Off** campaign (`discountPercent: 10` in `data/campaign.json`): updated the seasonal hero banner & pop-up, added automatic `-10%` calculation + crossed-out original price in the 2-in-1 Gift Card builder (`#gift-pocket`) and pre-filled WhatsApp text, and added subtle holiday offer notes above the Spa menu and inside the Timma panel (all auto-hide when `discountPercent` is `0`).
- Added an embedded **Google Map** + **Open in Google Maps** directions button inside `#visit` driven by `mapQuery` in `data/shop.json`.
- Updated `.env.example` with Resend sandbox testing instructions for `huyhoang.notahuman@gmail.com`.
- Authored `CODE_MAP.md` documenting the full directory tree, request/data flows, "Where do I change X?" lookup table, API routes, and Cloudflare secrets; refreshed `README.md`, `.pages.yml`, and `assets/js/content-fallback.js`.

### Streamlined Timma Booking & In-Store/WhatsApp Flower Flow (`redesign-v5`)
- Created `redesign-v5` branch (preserving the custom Google Calendar booking prototype on `redesign-v4`) while keeping the exact Nordic Evening Conservatory color palette unchanged.
- Removed the custom booking engine completely so online appointments run cleanly on Timma until a dedicated booking system is designed later:
  - Deleted `data/booking.json`, `src/api/availability.mjs`, `src/api/book.mjs`, `src/api/cancel-booking.mjs`, `src/api/admin-bookings.mjs`, `src/api/_lib/booking-engine.mjs`, and `src/api/_lib/gcal.mjs`.
  - Simplified `src/worker.mjs` to route only `/api/auth`, `/api/publish`, and `/api/inquiry`, passing Cloudflare `env` bindings directly into handlers alongside `process.env` fallback in `src/api/_lib/security.mjs` and structured JSON error logs.
  - Pruned booking email templates from `src/api/_lib/mailer.mjs`, removed `data/booking.json` from `ALLOWED_JSON_FILES` and booking cancel-token helpers from `src/api/_lib/security.mjs`, and removed the Bookings Manager modal/button from `assets/editor.js` and `assets/editor.css`.
- Switched all nail, pedicure, head spa, and massage CTAs on `index.html`, `nails.html`, and `assets/app.js` to open **Timma** (`timmaUrl` in `data/shop.json`, with optional inline `varaa.timma.fi` iframe support via `timmaEmbedUrl`).
- Updated the **Flowers & Plants** showcase, custom bouquet strip, 2-in-1 Gift Card builder, and `#visit` **Flowers & Gift Cards** tab so customers can clearly **buy in-store at Puistolantori 1** or **order via pre-filled WhatsApp** (`whatsappNumber` in `data/shop.json`), while keeping the optional `/api/inquiry` message form focused solely on flowers, houseplants, events, and 2-in-1 Gift Cards.
- Updated `wrangler.jsonc` (`GITHUB_BRANCH: "redesign-v5"`, `compatibility_date: "2026-12-09"`, enabled Workers Logs + Traces), `.env.example`, `.pages.yml`, `assets/content-fallback.js`, and `README.md`.

### Agent Tooling & Cloudflare Plugin Sync (`redesign-v4`)
- Installed the **Cloudflare** Antigravity plugin (`antigravity-plugins-partners/plugin/cloudflare`) to bring Cloudflare Workers/Wrangler skills (`cloudflare`, `wrangler`, `workers-best-practices`, `workers-development`, etc.) and the Cloudflare MCP server into Antigravity, matching `.claude/settings.json`.

---

## 2026-12-08

### Move hosting from Netlify to Cloudflare Workers (`cloudflare-migration`)
- Moved `netlify/functions/` → `src/api/` and added `src/worker.mjs`, which routes `/api/*` to the existing handlers (unchanged Request/Response code) and adds security + `no-store` headers.
- Added `wrangler.jsonc` (Workers Static Assets, `run_worker_first: ["/api/*"]`, `nodejs_compat`), `_headers` (ported from `netlify.toml`), `.assetsignore` (keeps `src/`, docs, config and `node_modules` private), `package.json` with local Wrangler, and `.nvmrc` (Node 24).
- `booking-engine.mjs` now bundles `data/*.json` at deploy time (Workers have no filesystem); `security.mjs` reads secrets from `process.env` and the client IP from `cf-connecting-ip`.
- Replaced Netlify Forms with `POST /api/inquiry` (honeypot, same-origin check, rate limit, Resend email to `OWNER_BOOKING_EMAIL`); `assets/app.js` contact form and booking fallback now post there.
- Removed `netlify.toml`; updated README, `.env.example`, and editor/app copy that mentioned Netlify.
- Added `.claude/settings.json` enabling the Cloudflare plugin for this project (and cloud sessions).
- Verified locally with `wrangler dev`: pages and `/data/*` served, private files 404, `/api/availability` loads the bundled menu, `/api/inquiry` honeypot/same-origin/503-without-Resend paths behave.

---

## 2026-12-04

### Zero-Fee Direct Web Booking Engine (Netlify Functions + Google Calendar + Resend) (`redesign-v4`)
- Built a complete, zero-dependency, 0%-commission direct booking backend on Netlify Functions v2 replacing Timma:
  - `data/booking.json`: Configurable 30-min slot intervals, 15-min turnaround buffer, 60-min lead time, 60-day advance window, 12-hour cancellation policy, `showTimmaFallback: false`, and 4-specialist roster (`Anna`, `Hedi`, `Sona`, `Harjoittelija`) mapped to their real service categories & hours.
  - `netlify/functions/_lib/gcal.mjs`: Pure Node RS256 Service Account JWT Google Calendar v3 client (`freeBusy`, `createCalendarEvent`, `listCalendarEvents`, `deleteCalendarEvent`) supporting either 1 shared `GOOGLE_CALENDAR_ID` or per-staff calendars (`GCAL_ID_ANNA`, `GCAL_ID_HEDI`, `GCAL_ID_SONA`, `GCAL_ID_INTERN`).
  - `netlify/functions/_lib/booking-engine.mjs`: DST-aware `Europe/Helsinki` time math, multi-staff conflict + buffer checking, authoritative server-side pricing & add-ons calculation, `AAVA-XXXX` booking refs, and `.ics` calendar invite builder.
  - `netlify/functions/_lib/mailer.mjs`: Optional Resend confirmation emails (EN/FI) with `.ics` attachment, signed cancellation links, and instant owner alerts.
  - `netlify/functions/availability.mjs` (`/api/availability`), `book.mjs` (`/api/book` with race-condition double-booking protection, per-IP rate limiting, honeypot, and CSRF checks), `cancel-booking.mjs` (`/api/cancel-booking` with safe GET confirmation screen + POST signed-token cancellation), and `admin-bookings.mjs` (`/api/admin-bookings` owner-authenticated list & cancel).
- Upgraded `#visit` booking studio in `index.html`, `nails.html`, `assets/app.js`, and `assets/styles.css` with 7-section category & treatment selection, interactive `Kädet/kynnet` `Lisäpalvelut` add-on chips, specialist picker, live `/api/availability` slot grid, inline customer form, instant confirmation card with 1-click `.ics` download + WhatsApp handoff, and graceful Netlify Forms fallback when Google Calendar keys are not configured yet.
- Added **Bookings** manager modal directly to the `?edit=1` Owner Edit Dock (`assets/editor.js`, `assets/editor.css`).
- Updated `netlify.toml` (`included_files = ["data/**"]`), `.env.example`, `.pages.yml` (fixed stray `gift_story` YAML block + added `booking` config), `assets/content-fallback.js`, and `README.md`.

### Complete 7-Section Timma Menu Sync & GSAP Conservatory Motion System (`redesign-v4`)
- Created `redesign-v4` branch and synced `data/spa.json`, `data/shop.json`, `assets/content-fallback.js`, and `.pages.yml` with the complete 7-section Timma service catalog (58 individual treatments with exact durations and euro prices, plus 7 `Kädet/kynnet` `Lisäpalvelut` nail art/extension add-ons):
  1. `Jalkahoidot` (6)
  2. `Kädet/kynnet` (12 + 7 `Lisäpalvelut` add-ons)
  3. `Urheiluhieronta` (12)
  4. `Thaihieronta` (11)
  5. `Vietnamilainen hieronta` (7)
  6. `Rentouttava hius- ja päänahan hoito` (3)
  7. `Harjoittelijahoidot` (7)
- Updated `data/shop.json` (and fallback HTML) with verified Timma phone number (`+358 41 319 1686`) and free parking hint (`Ilmainen pysäköinti`).
- Refactored `#spa-menu-tabs` on both `index.html#spa` and `nails.html#nail-menu` to render dynamically from `data/spa.json` (defaulting `nails.html` to `Kädet/kynnet`), displaying treatment durations, exact Timma section labels, and the `Lisäpalvelut` add-ons ledger, and wired all 7 sections into the `#visit` booking picker and `?edit=1` inline editor.
- Added self-hosted official GSAP 3.13 (`assets/vendor/gsap/`: `gsap.min.js`, `ScrollTrigger.min.js`, `Flip.min.js`, `ScrollToPlugin.min.js`) and bespoke Nordic Evening Conservatory choreography (`assets/motion.js`): choreographed hero opening timeline, desktop layered collage & Story panorama scroll parallax, `gsap.quickTo()` pointer depth & twilight spotlight tracking, header scroll progress hairline, `ScrollTrigger.batch()` card reveals, `Flip` layout transitions for Flower & Nail Lookbook filters, 2-in-1 Gift Card total roll-up counter, and full `gsap.matchMedia()` reduced-motion + Owner Edit Mode (`?edit=1`) safeguards.

### Real Timma Pricing Sync & Interactive Timma-Style Booking Module (`redesign-v3`)
- Synced `data/spa.json`, `data/shop.json`, and `data/gift-story.json` with the client's live Timma profile (`https://timma.fi/yritys/aava-floristi-sincere-9-master`): `Puistolantori 1, 00760 Helsinki (Puistola)`, Timma hours (`Mon-Fri 09:00 - 19:00`, `Sat-Sun 09:00 - 16:00`), accepted payments (`MobilePay`, `S-Pankki`, `Edenred & ePassi` for massage), real 4-category service pricing across 25 treatments (`Pedicures`, `Hands & Nails`, `Head Spa`, `Massage`), and synced lookbook + Gift Card prices.
- Added category tabs (`#spa-menu-tabs`) on both `index.html#spa` and `nails.html#nail-menu` so visitors can browse all 4 Timma categories or the flagship overview, with `?edit=1` inline editing support across all categorized items.
- Built the tabbed `#visit` booking module (`Book Nail / Spa Time` | `Gift Card & Flowers`) in `index.html`, `assets/app.js`, and `assets/styles.css` with interactive Category → Treatment (exact Timma price) → Date → Time Slot selection (respecting `16:00` weekend closing), pre-filling `aava-inquiry` OR jumping straight to Timma (`timmaUrl`), plus an optional `timmaEmbedUrl` (`varaa.timma.fi`) iframe slot configured in `data/shop.json` / `.pages.yml`.

### Nordic Evening Conservatory Redesign & Dedicated Nail Lookbook (`redesign-v3`)
- Created `redesign-v3` branch implementing the approved **Nordic Evening Conservatory** direction (default `#151A17` forest-espresso twilight palette, warm `#F5F1E8` ivory display typography, tactile `#F4EFE6` linen-ivory stitched 2-in-1 Gift Card voucher & Request Panel, subtle pink `Floristi` storefront glow accent, overlapping bouquet + twilight kahvi hero collage, bottom tabular guide-price strip, plus optional Daylight Conservatory toggle).
- Built dedicated bilingual sub-page `nails.html` (**Nails, Pedicure & Quiet Spa Lookbook**) with category filters (`All Looks`, `Gel Nails`, `Gel Manicure`, `Pedicure & Spa`), synced Treatment Menu & Guide Prices, and cross-page deep-link booking (`index.html?service=...&note=...#visit` and `?pair=...#gift-pocket`).
- Added 6 newly generated Nordic studio nail, pedicure, and sanctuary photographs (`nail-sheer-rose.jpg`, `nail-micro-french.jpg`, `nail-berry-kahvi.jpg`, `nail-pearl-glaze.jpg`, `nail-spa-pedicure.jpg`, `nail-studio-corner.jpg`) paired with 2 existing studio nail/spa photos for a cohesive 8-look gallery in `data/spa.json` (and kept `index.html#spa` calm with a 3-thumbnail lookbook teaser).
- Extended On-Page Owner Visual Editor (`assets/editor.js`, `assets/editor.css`) to `nails.html?edit=1` so the owner can swap photos, edit lookbook titles/captions/prices, change categories, and add/remove nail portfolio photos in place while keeping seasonal campaigns (`data/campaign.json`) designer-managed.
- Restored `Roses & Bouquets` EN ledger detail to `25€ - 45€` in `data/flowers.json`, updated `.pages.yml` with the `gallery` list, and synced `assets/content-fallback.js`.

---

## 2026-12-03

### Designer-Managed Seasonal Campaigns & Christmas Event (`redesign-v2`)
- Refactored `data/campaign.json` into a 1-word preset system (`activeCampaign`: `"christmas"`, `"mothers-day"`, `"seasonal-default"`, or `"none"`) so seasonal promotions can be swapped in seconds as a monthly Care Plan service.
- Locked `data/campaign.json` out of client Owner Edit Mode both in UI (`assets/editor.js`) and server-side (`netlify/functions/_lib/security.mjs`, returns `400`).
- Generated bespoke Nordic Christmas floral studio photography (`assets/images/christmas-campaign.jpg`) and added a full-width, dismissible **Hero Campaign Banner** (`#campaign-hero-banner`) above the opening spread paired with the **Christmas Bouquet & Spa Gift Card** pop-up (full EN/FI parity).

### Documentation & Handoff Hygiene (`redesign-v2`)
- Added `README.md` documenting architecture, branches, folder structure, Owner Quick Guide, Netlify deployment steps, security model, and pre-launch checklist.
- Added `LOG.md` (this file) tracking dated milestones and commits.
- Added `.gitignore` (protects `.env`, `.netlify/`, `.DS_Store`, `node_modules/`) and `.env.example` for safe environment variable reference.

### Netlify Live Publishing Diagnostics & Token Fix (`redesign-v2`)
- `562edc3` — Triggered Netlify redeploy after updating `GITHUB_TOKEN` with `Contents: Read and write` permission on `Notahuman1998/aava-floristi-web`.
- `86a8398` — Trimmed whitespace on `GITHUB_TOKEN` in `netlify/functions/publish.mjs` and added safe HTTP status hints (`401` / `403` / `404` / `422`) for authenticated publish troubleshooting.
- `89d1fd0` — Triggered fresh Netlify deploy via empty commit so new environment secrets loaded into Netlify Functions.

### On-Page Owner Visual Editor & Netlify Forms (`redesign-v2`)
- `40aac69` — Built zero-overhead On-Page Owner Visual Editor (`assets/editor.js`, `assets/editor.css`) lazy-loaded only on `?edit=1` (linked via discreet footer `Owner` link):
  - Click-to-edit inline text, prices, phone, address, opening hours, and Gift Card dropdown options in both **EN** and **FI**.
  - Click-to-replace photos across all page slots with automatic client-side Canvas resizing/compression (`<= 1400px` JPEG).
  - In-place add/remove controls for Flower/Plant cards and Spa treatments, plus 1-click Seasonal Campaign Pop-up ON/OFF and live editing.
- Added hardened Netlify Functions v2 (`netlify/functions/auth.mjs`, `netlify/functions/publish.mjs`, `netlify/functions/_lib/security.mjs`) with constant-time password verification, per-IP rate limiting, `HttpOnly; Secure; SameSite=Strict` HMAC-SHA256 cookies, same-origin CSRF checks, strict 5-file JSON allow-list, image magic-byte verification, and atomic single-commit publishing via the GitHub Git Data API.
- Added `netlify.toml` with security headers, `no-store` on `/api/*`, and `must-revalidate` on `/data/*`.
- Wired Netlify Forms (`aava-inquiry`) + honeypot into the `#visit` inquiry form.
- Fixed WCAG AA contrast on `.footer-owner-link` (removed reduced opacity).

### Studio Menu Folio v2 & Pages CMS Architecture (`redesign-v2`)
- `2a74551` — Designed and built **Studio Menu Folio** (selected via Impeccable concept-seed & interactive direction board) on `redesign-v2`:
  - Full-bleed 50/50 split opening spread (`#F3EFE7` Linen Cream left / `#DCE6DF` Eucalyptus Mist right + `#191B18` / `#141E1A` Evening Folio dark mode) with central `1px` fold spine and flat stitched 2-in-1 Bouquet + Spa Gift Card composer.
  - Self-hosted `Brygada 1918` and `Schibsted Grotesk` `.woff2` fonts (`assets/fonts/folio-fonts.css`), inline Phosphor SVG icon sprite, 8 cohesive studio photographs with embedded provenance, EN/FI bilingual parity, live Helsinki opening status, filterable floral showcase, and toggleable Seasonal Campaign Pop-up.
  - Completed independent Finish Review + Verdict Pass (`disposition: ship` on all 7 scored material fixes: display type hierarchy, flat stitched borders + 2-column pocket selects, WCAG AA `--accent-text` contrast, CMS data hydration, modal focus trap & outline polish, motion & disabled states).
  - Split editable shop content into 5 modular files under `data/` (`campaign.json`, `shop.json`, `flowers.json`, `spa.json`, `gift-story.json`) with synced `assets/content-fallback.js` and `.pages.yml` for Pages CMS.
  - Authored `PRODUCT.md`, `DESIGN.md`, and `.impeccable/design.json`.

### Version 1 Nordic Redesign (`redesign`)
- `19ca572` — Built first full redesign using `design-taste-frontend` skill with bespoke Nordic studio photography, bilingual EN/FI toggle, and dark mode.

### Baseline (`master`)
- `c64b7ee` — Initial repository commit capturing the original Aava Floristi & Spa website before redesigns.
