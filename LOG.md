# Change Log

All notable changes to the **Aava Floristi & Spa** website are recorded here in reverse chronological order by date.

---

## 2026-12-03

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
