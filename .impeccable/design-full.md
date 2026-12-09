---
name: Aava Floristi & Spa
description: Nordic Evening Conservatory — deep forest-espresso twilight ground pairing warm ivory serif floristry with stitched linen-ivory 2-in-1 Gift Card stationery and a dedicated Nails & Spa Lookbook sub-page.
colors:
  berry-rose: "#A82E55"
  berry-rose-deep: "#8E2346"
  conservatory-rose: "#F08DAE"
  floristi-glow: "#E8789B"
  berry-rose-ink: "#9E264E"
  forest-espresso: "#191C18"
  conservatory-moss: "#20251F"
  conservatory-elevated: "#2A3029"
  conservatory-card: "#1E231D"
  banner-evergreen: "#1E2C24"
  warm-ivory: "#F5F1E8"
  eucalyptus-ash: "#C5CEC7"
  muted-sage-ash: "#9BA79F"
  linen-voucher: "#F4EFE6"
  linen-cream: "#F3EFE7"
  eucalyptus-mist: "#E4ECE6"
  voucher-paper: "#FAF8F3"
  pine-ink: "#1A221E"
  slate-pine: "#3C4A43"
  muted-sage-ink: "#505F57"
  status-open: "#5DD196"
  status-error: "#C22A42"
typography:
  display:
    fontFamily: "'Brygada 1918', Georgia, serif"
    fontSize: "4.15rem"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.028em"
  headline:
    fontFamily: "'Brygada 1918', Georgia, serif"
    fontSize: "1.65rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'Brygada 1918', Georgia, serif"
    fontSize: "1.32rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  body:
    fontFamily: "'Schibsted Grotesk', system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.58
    letterSpacing: "0em"
  label:
    fontFamily: "'Schibsted Grotesk', system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0em"
  body-vi:
    fontFamily: "'Be Vietnam Pro', system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.58
    letterSpacing: "0em"
rounded:
  inset: "11px"
  stitch: "11px"
  control: "12px"
  frame: "20px"
  pill: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "24px"
  lg: "44px"
  xl: "96px"
components:
  button-primary:
    backgroundColor: "{colors.berry-rose}"
    textColor: "#FFFFFF"
    rounded: "{rounded.pill}"
    padding: "14px 22px"
  button-primary-hover:
    backgroundColor: "{colors.berry-rose-deep}"
  button-secondary:
    backgroundColor: "{colors.voucher-paper}"
    textColor: "{colors.pine-ink}"
    rounded: "{rounded.pill}"
    padding: "10px 17px"
  folio-pocket:
    backgroundColor: "{colors.voucher-paper}"
    textColor: "{colors.pine-ink}"
    rounded: "{rounded.frame}"
    padding: "24px 22px"
  field-input:
    backgroundColor: "{colors.linen-cream}"
    textColor: "{colors.pine-ink}"
    rounded: "{rounded.control}"
    padding: "13px 15px"
---

# Design System: Aava Floristi & Spa

## Overview

**Creative North Star: "Nordic Evening Conservatory" (`redesign-v3`)**

Aava Floristi & Spa opens inside a calm twilight Finnish flower conservatory: deep forest-espresso ground (`#191C18`), monumental warm ivory display serif (`Brygada 1918`), tactile linen-ivory (`#F4EFE6`) stitched 2-in-1 Gift Card stationery, an overlapping floral + candlelit kahvi/nails collage, and a subtle pink `Floristi` beacon dot. An optional **Daylight Conservatory** toggle switches surfaces cleanly to warm linen (`#F3EFE7`) and pale sage (`#E4ECE6`), while the dedicated **`nails.html` Lookbook** houses the 8-photo nail and spa gallery so the main flower page remains calm and focused.

The system favors printed editorial restraint over SaaS chrome. Hierarchy comes from expressive high-contrast serif display headings paired with crisp Nordic grotesque tabular ledgers, flat hairline borders, and tactile press-impression states. It explicitly rejects generic glowing neon gradients, raw emoji icons, decorative section kickers/eyebrows, and nested glossy cards.

**Key Characteristics:**
- Split two-stock folio grammar (`Linen Cream` for floristry, `Eucalyptus Mist` for nails, spa, and kahvi) mirrored in an optional Evening Folio dark theme.
- Stitched dashed-line inner paper borders reserved for interactive vouchers, custom bouquet counter slips, request forms, and seasonal campaign inserts.
- Self-hosted editorial typography (`Brygada 1918` + `Schibsted Grotesk`) and uniform regular-weight Phosphor iconography.
- Live operational facts (Helsinki open/closed status, EN/FI/VI toggle, Gift Card guide total) printed directly inline inside folio ledgers rather than floating badges.

## Colors

A tactile paper-and-ink palette built from two contrasting studio stocks, deep botanical-pine typography, and one committed berry-rose action voice.

### Primary
- **Berry Rose** (`#B9355E`, hover `#9B284C`; text-grade **Berry Rose Ink** `#9E264E` for >= 5.2:1 contrast on Eucalyptus Mist; dark-mode luminous **Camellia Rose** `#E3658F` / `#ED7EA4`): Reserved strictly for primary conversion controls (`Build 2-in-1 Gift Card`, `Send Request`, `Book`), active language/tab underlines, and ledger prices/icons.

### Neutral
- **Linen Cream** (`#F3EFE7`; dark **Dark Linen** `#191B18`): Left folio page ground for Flowers, Plants, Our Story, and the site colophon.
- **Eucalyptus Mist** (`#DCE6DF`; dark **Dark Eucalyptus** `#141E1A`): Right folio page ground for Nails, Spa, Kahvi, and the Visit/Booking spread.
- **Voucher Paper** (`#FAF8F3`): Elevated crisp stock for stitched Gift Card pockets, framed photographic plates, forms, and seasonal campaign modals.
- **Pine Ink** (`#1A221E`): Primary headings, ledger titles, and body anchors (high contrast across both paper stocks).
- **Slate Pine** (`#3C4A43`) and **Muted Sage Ink** (`#505F57`): Secondary descriptions, captions, and helper text maintaining WCAG AA contrast on both linen and mist grounds.

### Named Rules
**The Two-Stock Split Rule.** Floristry lives on Linen Cream; spa and hospitality live on Eucalyptus Mist. Never invert a middle section into an unrelated dark hero block while in daylight mode.
**The Single-Accent Voice Rule.** Berry Rose signals action, active selection, and price highlights only. Backgrounds may hold soft, low-alpha light pools (blush and candle, `--pool-blush` / `--pool-candle`), never hard gradients, gradient text or a second accent hue.

## Typography

**Display Font:** `Brygada 1918` (self-hosted `.woff2`, fallback `Georgia, serif`)
**Body Font:** `Schibsted Grotesk` (self-hosted `.woff2`, fallback `system-ui, -apple-system, sans-serif`)
**Vietnamese Body Font:** `Be Vietnam Pro` (self-hosted `.woff2`), used only when `html[lang="vi"]`. Schibsted Grotesk has no Vietnamese letters, so the browser would otherwise mix fonts inside words. Headings stay `Brygada 1918`, which ships a Vietnamese subset.

**Character:** `Brygada 1918` brings sculptural wedge-serif editorial warmth to headings and folio titles, while `Schibsted Grotesk`—designed specifically for Nordic languages—provides sharp legibility for Finnish/English copy (`ä`, `ö`, `å`, `€`) and crisp `tabular-nums` alignment across prices and hours.

### Hierarchy
- **Display** (500, hero `clamp(2.45rem, 4.35vw, 4.15rem)`, line-height `1.06`, tracking `-0.022em`; lines after the first are italic): Opening folio page titles (`Today's Blooms & Plants`, `Nails, Spa & Kahvi`), stepping down cleanly to section headers (500, `clamp(1.85rem, 2.6vw, 2.45rem)`).
- **Headline** (600, `1.55rem–1.75rem`, line-height `1.15`): Stitched Gift Card pocket, Campaign Pop-up title, and Request Panel heading.
- **Title** (600, `1.2rem–1.35rem`, line-height `1.2`): Catalog plate headings, treatment menu titles, and visit sub-blocks.
- **Body** (400/500, `0.9375rem–1rem`, line-height `1.58`, max-width `58–60ch`): Editorial descriptions and story paragraphs.
- **Label** (600, `0.8125rem–0.875rem`): Form labels above inputs, filter pills, ledger prices (`tabular-nums`), and inline hours.

### Named Rules
**The No-Kicker Rule.** Headings stand alone without uppercase micro-eyebrows or `01 / 02` section numbers above them.
**The Whispered-Line Rule.** Display headings are Brygada 500, not bold; in the hero every line after the first is italic (`::first-line` stays upright), so it works for any copy in any language.

## Layout

Desktop (`>= 1040px`) opens with a full-bleed 50/50 split canvas (`max-width: 1360px` inner content) arranged in a 3-column grid (`1fr | clamp(340px, 27.5vw, 404px) | 1fr`) over a continuous `1px` central spine so the stitched Gift Card pocket straddles the fold without ever overlapping adjacent ledgers. Below the opening spread, sections alternate between full-width Linen Cream and Eucalyptus Mist bands separated by crisp `1px` folio rules (`padding: clamp(4rem, 7vw, 6.5rem) clamp(1.25rem, 3.2vw, 2.5rem)`). On screens `< 1040px`, the opening folio collapses into cleanly stacked Linen → Stitched Gift Card Pocket → Eucalyptus Mist pages with zero horizontal overflow down to `360px`.

## Elevation & Depth

The system is **soft paper in candlelight**. Photos, catalog and nail cards, the Gift Card pocket, story and spa frames and the map float on one soft offset shadow (`--shadow-soft`: dark `0 26px 50px -26px rgba(0,0,0,0.7), 0 3px 10px -4px rgba(0,0,0,0.35)`; daylight blush-tinted `0 24px 46px -26px rgba(104,48,64,0.34), 0 3px 10px -5px rgba(60,40,40,0.12)`) instead of hard `1px` outlines. Raised cards sit one tone lighter than their section (`--ground-elevated` at night, `--ground-card` paper by day) and lift `3px` on hover. Info cards (ritual notes, lookbook teaser) are tonal only, with no shadow. The dashed stitch inside paper frames stays. Modal dialogs and the phone menu keep the heavier `--shadow-modal`. The hero carries two low light pools: blush top right, candle bottom left.

### Named Rules
**The Soft-Depth Rule.** Photos, cards and paper stock float on one soft, offset shadow (`--shadow-soft`) with no hard `1px` outline; the dashed stitch stays as the paper motif. The heavy `--shadow-modal` is only for modals and the phone menu.

## Shapes

Soft rounded paper geometry: photos, cards, stitched pockets, panels and modals use `20px` corners, with `11px` on anything nested inside a padded frame (dashed stitch, framed photos). Buttons, filter pills, tabs, chips and icon buttons are full pills/circles; inputs and selects use `12px`. The offer percentage is a round paper seal (italic Brygada 500 on `--voucher-paper`). Interactive buttons use tactile press-impression feedback (`translateY(1px) scale(0.99)` on `:active`).

## Motion

GSAP 3.13 (self-hosted) in `site/assets/js/motion.js`, CSS keyframes for the hero light. Off in Owner Edit Mode.

- **Focal moment (hero, both pages):** the blush and candle light pools fade up over 2.4s, then breathe slowly (opacity only, paused off screen). The headline is split into inline word spans that come into focus from `blur(10px)` with a 0.075s stagger; the spans are removed again when the opening ends. The main photo blooms from `inset(14% 12% round 50%)` to full over 1.8s `expo.out` while settling from `scale(1.14)`. The opening is skipped if the page was already painted more than 250ms earlier, so slow connections never see content vanish and replay.
- **Supporting:** section headings focus in (`blur(8px)`, 8px rise); story and spa photos bloom; flower and nail cards rise 18px in batches while their photo settles from `scale(1.08)`; other blocks rise 14px. All `expo.out`, about 1s.
- **Hover:** cards stay still; a blush glow gathers under them. Photos inside scale 1.03.
- **Reduced motion:** hero parts fade in with opacity only (0.5s); no blur, movement, parallax or breathing light.

### Named Rules
**The Candlelight Motion Rule.** One focal moment only: the hero opening (light pools warm up, the headline comes into focus word by word from a soft blur, the main photo blooms open through a round mask). Elsewhere motion stays quiet: headings focus in, photos bloom, cards rise softly with `expo.out`. Hover never moves a card; a blush glow gathers beneath it. Reduced motion keeps only short opacity fades and still light.

## Components

### Buttons
- **Shape:** Crisp stationery rectangle (`6px` radius), single-line `white-space: nowrap`.
- **Primary:** Berry Rose (`#B9355E`) background with crisp white text (`#FFFFFF`), `14px 22px` padding, shifting to deep Berry Rose (`#9B284C`) on hover and pressing down `1px` on `:active`.
- **Secondary:** Voucher Paper (`#FAF8F3`) background, Pine Ink (`#1A221E`) text, hairline border, warming on hover.

### Stitched Voucher Pockets & Modals
- **Corner Style:** Double-layered paper construction—outer `8px` solid hairline frame (`10px` mat padding) enclosing an inner `5px` dashed stitched border (`22px–24px` internal padding).
- **Used for:** The central 2-in-1 Gift Card Composer, Custom Bouquet Counter Strip, Request Form Panel, and Toggleable Seasonal Campaign Pop-up.

### Hairline Price Ledgers
- **Style:** Full-width interactive rows separated by `1px` bottom rules with generous `13.6px 12px` padding, tabular-nums pricing aligned right, and subtle paper hover tint.

### Inputs / Fields
- **Style:** Label positioned above input, helper text above textarea, inline error message below; Linen Cream (`#F3EFE7`) fill inside Voucher Paper containers, `6px` radius, `1px` crisp border, Berry Rose focus ring (`3px` translucent halo).

### Navigation
- **Style:** Sticky `72px` header riding seamlessly across the 50/50 Linen/Eucalyptus split seam, pairing wordmark + `Est. 2016`, four underline-hover links, inline live Helsinki open/closed hours, `EN / FI` text switcher, Evening/Daylight theme button, and a full-height accessible mobile drawer below `960px`.

## Do's and Don'ts

### Do:
- **Do** keep everyday shop data (`site/data/shop.json`, `flowers.json`, `spa.json`, `gift-story.json`, `texts.json`) editable in place via Owner Edit Mode on both pages (`/?edit=1`, `/nails/?edit=1`). In `site/data/campaign.json` the owner edits the texts; the discount % and on/off switch stay designer-managed. Keep `site/assets/js/content-fallback.js` synced for offline `file://` preview.
- **Do** maintain full Finnish (`FI`), English (`EN`) and Vietnamese (`VI`) parity across every heading, button, placeholder, error message, and campaign pop-up string. Finnish is the default.
- **Do** preserve `>= 12px` internal padding directly on every bordered or tinted container and keep `tabular-nums` on all prices and opening hours.
- **Do** keep all photography clean and un-stamped—never overlay price badges or category pills on top of photos.

### Don't:
- **Don't** add uppercase micro-eyebrows, `01 / 02` section numbers, or raw OS emojis anywhere in UI chrome.
- **Don't** link external Google Fonts or Tailwind CDNs—self-host fonts in `site/assets/fonts/` and icons via the inline Phosphor SVG sprite.
- **Don't** fabricate unverified shop claims (street address, phone number, or fake customer testimonials); keep undecided placeholders clearly marked until the owner fills them in `site/data/shop.json` via Owner Edit Mode.
