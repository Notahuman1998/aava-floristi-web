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

<!-- impeccable:design-map -->
Name: Aava Floristi & Spa
Colors: primary: berry-rose #A82E55; neutral: linen-cream #F3EFE7; neutral: eucalyptus-mist #E4ECE6; neutral: pine-ink #1A221E
Fonts: Brygada 1918 (display, headline, title); Schibsted Grotesk (body, label); Be Vietnam Pro (body-vi)
Spacing: xs 8px, sm 12px, md 24px, lg 44px, xl 96px
Radius: inset 4px, stitch 5px, control 6px, frame 8px, pill 9999px
North Star: "Nordic Evening Conservatory" (`redesign-v3`)
Rules:
- The Two-Stock Split Rule. Floristry lives on Linen Cream; spa and hospitality live on Eucalyptus Mist.
- The Single-Accent Voice Rule. Berry Rose signals action, active selection, and price highlights only—never decorate backgrounds with gradients or competing secondary accent hues.
- The No-Kicker Rule. Headings stand alone without uppercase micro-eyebrows or `01 / 02` section numbers above them.
- The Paper-Over-Shadow Rule. Rely on paper stock shifts and stitched/solid `1px` borders first; reserve elevation shadows strictly for floating modal dialogs.
Don't:
- Don't add uppercase micro-eyebrows, `01 / 02` section numbers, or raw OS emojis anywhere in UI chrome.
- Don't link external Google Fonts or Tailwind CDNs—self-host fonts in `site/assets/fonts/` and icons via the inline Phosphor SVG sprite.
- Don't fabricate unverified shop claims (street address, phone number, or fake customer testimonials); keep undecided placeholders clearly marked until the owner fills them in `site/data/shop.json` via Owner Edit Mode.
Do:
- Do keep everyday shop data (`site/data/shop.json`, `flowers.json`, `spa.json`, `gift-story.json`, `texts.json`) editable in place via Owner Edit Mode on both pages (`/?edit=1`, `/nails/?edit=1`).
- Do maintain full Finnish (`FI`), English (`EN`) and Vietnamese (`VI`) parity across every heading, button, placeholder, error message, and campaign pop-up string.
- Do preserve `>= 12px` internal padding directly on every bordered or tinted container and keep `tabular-nums` on all prices and opening hours.
- Do keep all photography clean and un-stamped—never overlay price badges or category pills on top of photos.
Map: site/data/shop.json
Map: site/data/campaign.json
Map: site/assets/js/content-fallback.js
Map: site/assets/fonts/
Full: .impeccable/design-full.md (read a section when you need its detail)
