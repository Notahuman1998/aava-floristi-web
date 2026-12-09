# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS (no WordPress, no heavy framework), structured around modular `site/data/*.json` files managed by the On-Page Owner Edit Mode on Cloudflare Workers (everyday content) and Pages CMS / Git presets (seasonal campaigns), across a main boutique landing page (`site/index.html`) and a dedicated Nail & Spa Lookbook gallery (`site/nails/index.html`).

## Users

Local Finnish and English-speaking customers in Finland looking for fresh flowers, lasting houseplants, thoughtful local gifts, or unhurried nail and spa care—browsing on mobile or desktop for everyday bouquets, seasonal occasions (Mother's Day, graduations, weddings, sympathy), or personal self-care.

## Product Purpose

Introduce visitors to Aava Floristi & Spa's unexpected 2-in-1 boutique concept—fresh flowers and plants paired with gel nails, spa pedicures, massage, and warm coffee (kahvi) under one roof—so first-time visitors immediately understand the pairing, discover combined Flower + Spa Gift Cards, and feel welcome to book, pre-order, or walk in.

## Positioning

A decade-old (Est. 2016) Finnish-Vietnamese family boutique (`Tmi - Trian`) combining daily-conditioned floristry and a quiet beauty sanctuary behind the floral door, making a freshly tied bouquet paired with a Nail/Spa Gift Card an authentic one-stop local experience neither standard florists nor chain nail salons offer.

## Operating Context

- Bilingual shop serving both Finnish (`FI`) and English (`EN`) customers; language toggle must cover all visible UI, product offerings, service menu, pop-up campaign, and form labels/placeholders/feedback.
- Walk-ins and advance bookings/pre-orders via phone, WhatsApp, or quick inquiry form.
- Accepts MobilePay and S-Pankki.
- Seasonal campaigns (e.g. Mother's Day / Äitienpäivä, Valentine's Day, graduations, holiday hours) need a non-technical way to toggle a Campaign Pop-up ON/OFF and swap photos/prices via `content.json` (ready for future `/admin` CMS).

## Capabilities and Constraints

- **Must preserve:**
  - Full EN / FI bilingual language switching across all content.
  - Flower & plant showcase with interactive category filtering (`All Favorites`, `Roses & Tulips`, `Ficus & Houseplants`, `Gifts & Vases`) covering roses & hand-tied bouquets (`25€ - 45€`), tulips & lisianthus, Ficus/Monstera/Anthurium/Phalaenopsis orchids, heart-holding teddy bear picks/cards/vases, celebration/graduation/wedding/sympathy floristry, and custom budget bouquets.
  - Nails, Spa & Kahvi treatment menu with sample guide prices (`Gel Nails / Extensions 55€ - 75€`, `Gel Polish Manicure 40€ - 50€`, `Spa Pedicure 55€`, `Relaxing Spa Massage 45€ / 45 min`), complimentary warm kahvi, and combined Flower + Spa Gift Card highlight.
  - Shop story: 10+ years in Finland (`Est. 2016`), `Tmi - Trian`, Finnish-Vietnamese hospitality, pink neon `Floristi` store sign, counter waving cat, MobilePay & S-Pankki.
  - Opening hours (`Mon-Fri 09:30 - 18:00`, `Sat 10:00 - 16:00`, `Sun 11:00 - 15:00`), Google Reviews (`4.9 / 5`), and inquiry form (Name, Phone, Service select with 5 categories, Message, validation & demo confirmation).
  - Stable anchor IDs (`#flowers`, `#spa`, `#about`, `#visit`).
  - Toggleable Campaign Pop-up controlled via `content.json` (with dismiss state and bilingual copy).
- **Explicitly undecided / editable placeholders (do not fabricate real business details):**
  - Exact street address, city, and postcode (`[Insert Street Address Here], Finland`).
  - Final live shop phone/WhatsApp number (placeholder `+358 40 123 4567`).
  - Resend API key so the inquiry form (`/api/inquiry`) can email the owner (WhatsApp deep link works already).
  - Spa prices are sample guide rates editable by the owner.

## Brand Commitments

- Brand name: **Aava Floristi & Spa** (`Tmi - Trian`), established ~2016 in Finland.
- Iconic physical storefront cues to honor as authentic story facts: pink neon `Floristi` light sign and lucky waving cat on the counter.
- Warm, welcoming neighborly hospitality—never cold, pretentious, or generic corporate copy.

## Evidence on Hand

- Existing bilingual copy, product categories, spa price ranges, opening hours, and inquiry workflow in `index.html`.
- Nine bespoke studio photographs in `assets/images/` (`hero-atelier.jpg`, `roses-bouquet.jpg`, `tulips-spring.jpg`, `ficus-plants.jpg`, `gifts-ceramics.jpg`, `celebrations-floral.jpg`, `nails-spa-kahvi.jpg`, `spa-massage-room.jpg`, `boutique-story.jpg`).
- Absent real evidence (must not be invented): customer testimonials with fake names, real street address, verified third-party press logos, or live booking calendar inventory.

## Product Principles

1. **Lead with the 2-in-1 surprise:** Make the union of fresh floristry and a quiet nail/spa sanctuary immediately clear, culminating naturally in combined Flower + Spa Gift Cards.
2. **Design for easy content handoff:** Separate layout from editable shop content (`.pages.yml` + `data/*.json` + toggleable Campaign Pop-up) so a non-technical owner can update photos, prices, and seasonal campaigns safely via Pages CMS.
3. **First-class bilingual parity:** Finnish and English receive equal typographic care, natural phrasing, and complete interactive coverage.
4. **Honest local hospitality:** Show real shop warmth, transparent guide pricing, and effortless next steps (gift card inquiry, booking, bouquet pre-order, or walk-in visit) without artificial hype.

## Accessibility & Inclusion

- Readable contrast (WCAG AA minimum), keyboard-navigable controls, accessible modal/drawer behavior for the Campaign Pop-up and mobile navigation, and reduced-motion respect.
