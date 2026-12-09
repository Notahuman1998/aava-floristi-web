---
name: Aava Floristi & Spa
description: Nordic Evening Conservatory — deep forest-espresso twilight ground pairing warm ivory serif floristry with stitched linen-ivory 2-in-1 Gift Card stationery and a dedicated Nails & Spa Lookbook sub-page.
colors:
  berry-rose: "#A82E55"
  berry-rose-deep: "#8E2346"
  conservatory-rose: "#F08DAE"
  floristi-glow: "#E8789B"
  berry-rose-ink: "#9E264E"
  forest-espresso: "#151A17"
  conservatory-moss: "#1B221E"
  conservatory-elevated: "#232C27"
  conservatory-card: "#1A211D"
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
    fontWeight: 700
    lineHeight: 1.03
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
  inset: "4px"
  stitch: "5px"
  control: "6px"
  frame: "8px"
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
    rounded: "{rounded.control}"
    padding: "14px 22px"
  button-primary-hover:
    backgroundColor: "{colors.berry-rose-deep}"
  button-secondary:
    backgroundColor: "{colors.voucher-paper}"
    textColor: "{colors.pine-ink}"
    rounded: "{rounded.control}"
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

Aava Floristi & Spa opens inside a calm twilight Finnish flower conservatory: deep forest-espresso ground (`#151A17`), monumental warm ivory display serif (`Brygada 1918`), tactile linen-ivory (`#F4EFE6`) stitched 2-in-1 Gift Card stationery, an overlapping floral + candlelit kahvi/nails collage, and a subtle pink `Floristi` beacon dot. An optional **Daylight Conservatory** toggle switches surfaces cleanly to warm linen (`#F3EFE7`) and pale sage (`#E4ECE6`), while the dedicated **`nails.html` Lookbook** houses the 8-photo nail and spa gallery so the main flower page remains calm and focused.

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
**The Single-Accent Voice Rule.** Berry Rose signals action, active selection, and price highlights only—never decorate backgrounds with gradients or competing secondary accent hues.

## Typography

**Display Font:** `Brygada 1918` (self-hosted `.woff2`, fallback `Georgia, serif`)
**Body Font:** `Schibsted Grotesk` (self-hosted `.woff2`, fallback `system-ui, -apple-system, sans-serif`)
**Vietnamese Body Font:** `Be Vietnam Pro` (self-hosted `.woff2`), used only when `html[lang="vi"]`. Schibsted Grotesk has no Vietnamese letters, so the browser would otherwise mix fonts inside words. Headings stay `Brygada 1918`, which ships a Vietnamese subset.

**Character:** `Brygada 1918` brings sculptural wedge-serif editorial warmth to headings and folio titles, while `Schibsted Grotesk`—designed specifically for Nordic languages—provides sharp legibility for Finnish/English copy (`ä`, `ö`, `å`, `€`) and crisp `tabular-nums` alignment across prices and hours.

### Hierarchy
- **Display** (700, `clamp(2.15rem, 2.95vw, 2.75rem)`, line-height `1.06`, tracking `-0.028em`): Opening folio page titles (`Today's Blooms & Plants`, `Nails, Spa & Kahvi`), stepping down cleanly to section headers (600, `clamp(1.75rem, 2.4vw, 2.25rem)`).
- **Headline** (600, `1.55rem–1.75rem`, line-height `1.15`): Stitched Gift Card pocket, Campaign Pop-up title, and Request Panel heading.
- **Title** (600, `1.2rem–1.35rem`, line-height `1.2`): Catalog plate headings, treatment menu titles, and visit sub-blocks.
- **Body** (400/500, `0.9375rem–1rem`, line-height `1.58`, max-width `58–60ch`): Editorial descriptions and story paragraphs.
- **Label** (600, `0.8125rem–0.875rem`): Form labels above inputs, filter pills, ledger prices (`tabular-nums`), and inline hours.

### Named Rules
**The No-Kicker Rule.** Headings stand alone without uppercase micro-eyebrows or `01 / 02` section numbers above them.

## Layout

Desktop (`>= 1040px`) opens with a full-bleed 50/50 split canvas (`max-width: 1360px` inner content) arranged in a 3-column grid (`1fr | clamp(340px, 27.5vw, 404px) | 1fr`) over a continuous `1px` central spine so the stitched Gift Card pocket straddles the fold without ever overlapping adjacent ledgers. Below the opening spread, sections alternate between full-width Linen Cream and Eucalyptus Mist bands separated by crisp `1px` folio rules (`padding: clamp(4rem, 7vw, 6.5rem) clamp(1.25rem, 3.2vw, 2.5rem)`). On screens `< 1040px`, the opening folio collapses into cleanly stacked Linen → Stitched Gift Card Pocket → Eucalyptus Mist pages with zero horizontal overflow down to `360px`.

## Elevation & Depth

The system is **flat and hairline-structured** like printed stationery. Surfaces—including the stitched center Gift Card pocket and Request Form—distinguish themselves through stock tint (`Linen Cream`, `Eucalyptus Mist`, `Voucher Paper`) and crisp `1px` solid/dashed borders with zero drop shadows. Only modal dialogs (`Seasonal Campaign Pop-up`) use pine-tinted elevation (`0 28px 64px -16px rgba(26, 34, 30, 0.34)`) to separate from the dimmed sheet behind them.

### Named Rules
**The Paper-Over-Shadow Rule.** Rely on paper stock shifts and stitched/solid `1px` borders first; reserve elevation shadows strictly for floating modal dialogs.

## Shapes

Sharp-tactile paper geometry locked to two tight corner radii: outer frames, catalog plates, stitched pockets, and modals use subtle book-card corners (`8px`), while interactive buttons, selects, inputs, filter controls, and photographic plates use crisp stationery corners (`6px`). Interactive buttons use tactile press-impression feedback (`translateY(1px) scale(0.99)` on `:active`).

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
