# AGENT PROMPT: Influencer Marketplace with Creator Directory and Campaign Package Builder

## Step 0: Work inside this folder
This `AGENT_PROMPT.md` is already inside the project folder `influencer-marketplace/`. Write every file **inside this same folder**. Do not create another project folder.

```
influencer-marketplace/
├── AGENT_PROMPT.md     # this file (leave it)
├── README.md           # how to customise this theme (brand, colours, creators, rates, packs, WhatsApp)
├── index.html          # landing (polaroid fan hero + search, niche stickers, creator rails, how it works, packs, creators band, FAQ)
├── creators.html       # creator directory: search, niche/platform/tier/city/language/budget filters, sort, shortlist
├── creator.html        # one creator (reads ?id=...): polaroid gallery + lightbox, audience sample, rate card, add to brief
├── campaign.html       # campaign package builder: line-up, deliverables, add-ons, live estimate → WhatsApp brief
├── join.html           # creator application form → WhatsApp to the creator team
├── policy.html         # privacy, brand terms, creator terms, disclosure rules, sample-data notice (hash-linkable)
└── assets/
    ├── CREDITS.md      # source + licence of every online image used
    ├── css/style.css   # design tokens (CSS variables), polaroid + sticker components, motion
    ├── img/            # logo (light/dark), favicon, fallback, avatar fallback (SVG)
    └── js/
        ├── config.js   # brand, WhatsApp numbers, fees, add-ons, packs, limits, storage keys (EDIT HERE ONLY)
        ├── data.js     # niches, cities, platforms, tiers, deliverables, creators, FAQs
        ├── market.js   # shared module: helpers, theme, chrome, overlays, shortlist + brief stores, pricing, polaroid renderer, rails
        ├── app.js      # landing page
        ├── creators.js # directory
        ├── creator.js  # profile, gallery lightbox, add-to-brief picker
        ├── campaign.js # package builder, live estimate, validation, WhatsApp brief
        ├── join.js     # creator application, validation, WhatsApp message
        └── policy.js   # table of contents scroll-sync
```

## Goal
A bright, friendly and trustworthy **influencer marketplace** for brands in Bangladesh. Brand managers, shop owners and agencies discover **fictional sample creators** (food, beauty, fashion, tech, travel, fitness, family, study, comedy, home) across Dhaka, Chattogram, Sylhet, Rajshahi, Khulna and Barishal; filter them by niche, platform, audience tier, city, language and starting rate; shortlist favourites; and build a **campaign brief** (who, which deliverables, how many, add-ons, dates, budget) with a live sample estimate. The brief goes to the marketplace team on WhatsApp, who check the creators' dates and send a real quote. Creators can **apply to join** with their own details.
This is a theme: nothing is booked, paid, contracted or guaranteed on the site. No creator is real. Every action ends in a shortlist on the device or a WhatsApp request a person answers.

## Quality bar: this is a premium, sellable theme
This site is sold as a **commercial website theme**, so it must look and feel like a top template on a premium marketplace, not a quick demo.
- **Own visual identity.** Follow the "Creator Polaroid" direction below exactly. Not a generic Tailwind starter: no default blue, no grey card grids, no left-text/right-photo hero. Use tilted polaroids, overlapping layers, round sticker badges, thick aubergine outlines and bold Unbounded type moments.
- **Design tokens in one place.** Colours, fonts, radius and shadows in `tailwind.config` **and** as CSS variables in `style.css`, so a buyer rebrands by changing a few values.
- **Typography.** Two families exactly: **Unbounded** (headings, numerals, sticker text, prices) and **Plus Jakarta Sans** (body, UI, forms). Fluid sizes with `clamp()`, tight tracking on big headings, body line-height 1.6–1.7, ~70 characters per line.
- **Spacing and depth.** 8px rhythm, `rounded-3xl` (24px) cards and panels, pill buttons, sticker shadows offset like a print (`4px 4px 0` aubergine) plus soft layered shadows on polaroids, sections at 96–128px desktop padding.
- **States.** Hover, `focus-visible`, active and disabled on every control. Designed empty (no creators match, empty shortlist, empty line-up), error (invalid id, form errors), over-budget warning and success (added, shortlisted, brief sent) states.
- **Micro-interactions.** Hero polaroid shuffle (below); polaroids straighten and lift on hover; a sticker "slap" (scale 1.15 → 1 with a small rotate) when a creator is shortlisted; rails that snap with prev/next buttons; staggered card reveals; a number tick when the estimate changes; animated toasts. Animate only `transform` and `opacity`, 150–600ms, easing `cubic-bezier(.22,1,.36,1)`.
- **Mobile first.** Full-screen mobile menu with staggered links; sticky bottom bar on creator (Add to brief / Shortlist) and campaign (estimate total + Send brief); 44px tap targets; no horizontal scroll at 360px; filters in a bottom-sheet on mobile.
- **Real content.** No lorem ipsum. Bangladesh context: Bangla and English creators, Dhaka areas (Dhanmondi, Mirpur, Uttara, Gulshan), Chattogram, Sylhet and the others; taka prices with Bangladeshi grouping (`৳1,25,000`); Eid, Pohela Boishakh, winter and back-to-school campaign ideas.
- **Consistency.** Header, footer, menu, WhatsApp bubble, toasts, the polaroid card and the sticker badge look and behave identically on every page.
- **SEO and sharing.** Unique `<title>`/description per page, Open Graph, SVG favicon, JSON-LD: `WebSite` + `SearchAction` (home), `CollectionPage` + `ItemList` (creators), `ProfilePage` (creator, sample person), `Service` with `AggregateOffer` (campaign), `WebPage` (join, policy).
- **Accessibility.** WCAG AA contrast in both themes, landmarks, `alt` text, `aria-label` on icon buttons, the shuffling hero has a visible **Pause/Play** button and pauses on hover and focus (WCAG 2.2.2), keyboard lightbox (arrows, Esc), focus trap in menu/sheets/dialogs, `aria-live="polite"` on result counts, shortlist count and estimate, `prefers-reduced-motion` respected (no shuffle, no bobbing).
- **Performance.** No heavy libraries. Lazy images with width/height, CDN size parameters, polaroid frames and stickers are pure CSS.

## Dual theme: light and dark (required)
Light is the lead mood ("lilac pin-board"); dark is an equally polished "aubergine after-party" counterpart, not an inversion.
- Tailwind `darkMode: 'class'`; all colours from CSS variables (`--bg --surface --surface-2 --text --muted --border --primary --pink-ink --mint --shadow …`) for `:root` and `.dark`, mapped into `tailwind.config`.
- Theme toggle (sun/moon morph) in header and mobile menu; first visit follows `prefers-color-scheme`; saved in `im.theme.v1`; no-flash head script; ~250ms colour cross-fade (none with reduced motion).
- Check both themes for: polaroid frames (warm white in light, soft bone `#F4EEFF` frames on dark so photos still read as prints), sticker outlines, tier pills, the estimate receipt, form fields, focus rings, toasts, sheets, WhatsApp bubble, footer and logo variants.

## Tech rules (strict)
- Pure HTML, CSS, vanilla JavaScript. No frameworks, no build tools.
- Tailwind via CDN `https://cdn.tailwindcss.com` with `tailwind.config`. Container layout: `theme.container = { center: true, padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' }, screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1320px' } }`; every section's content sits in `<div class="container">`, full-bleed backgrounds stay on the section.
- Lucide icons via CDN, pinned `https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js`; `lucide.createIcons()` after every render. Use generic icons for platforms (camera, clapperboard, play, music); never brand logos.
- Google Fonts, one stylesheet URL: **Unbounded** (400–800) and **Plus Jakarta Sans** (400–800). No third family.
- No `fetch` of local JSON; data lives in JS files. Root-relative paths without `.html`.
- Fully responsive (360px, 768px, 1024px, 1440px).

## Proven patterns to reuse
- **One shared module** `window.Market` in `market.js`: `esc`, `money`, `compact` (24,500 → "24.5K"), `ref`, `waUrl`, storage helpers, theme, toasts, overlays (one scrim, body lock, focus return, Esc closes top), header/menu/footer/bubble rendering, lookups (`creator(id)`, `niche(id)`, `city(id)`, `tier(creator)`), the polaroid renderer `polaroid(creator, opts)` used on every page, the rail controller, the **shortlist store** `Market.shortlist = { has, toggle, add, remove, list, count, clear, onChange }` and the **brief store** `Market.brief = { get, lineup, setItem, addCreator, removeCreator, setAddon, setDetails, applyPack, clear, onChange }`, and the pricing engine `Market.estimate(brief)`.
- **Event delegation** with data attributes (`data-shortlist`, `data-add-brief`, `data-qty`, `data-filter`, `data-open`, `data-close`, `data-rail`) on `document`.
- **Safe storage:** versioned keys, every `localStorage` call in `try/catch`, parsed data validated, unknown creator or deliverable ids dropped, quantities clamped.
- **Escape** every string put into `innerHTML` through `esc()`.
- **Forms:** 16px inputs on mobile, right `type`/`inputmode`/`autocomplete`, BD mobile format `01XXXXXXXXX`, inline errors plus one error summary that scrolls into view and takes focus.

## Images (important)
- Free Unsplash photos only (`images.unsplash.com/photo-…`, never premium), loaded from the CDN with `?w=…&q=80&auto=format&fit=crop`, each listed in `assets/CREDITS.md`.
- **Creators are fictional people.** Avatars are generic Unsplash portraits of everyday people (no celebrities, no known influencers, no one holding a branded product). The profile says "sample profile, photos are stock" in small print.
- Polaroid "work" shots show the **niche**, never a brand: home-cooked food, makeup brushes and skincare without labels, a saree or outfit on a rail or model, a laptop and phone on a desk, a hill or beach landscape, a workout, a parent with a child, a study desk, a living room. No packaging with readable brands, shop signs or logos.
- Every `<img>`: `alt`, width/height, `loading="lazy"` (except above the fold), `onerror` fallback to `assets/img/fallback.svg` (avatars to `assets/img/avatar.svg`).

## Design direction: "Creator Polaroid"
- **Mood:** a creator's pin-board on a lilac wall: playful, personal, social-first, but organised enough for a brand manager with a budget. Prints, stickers and marker-pen energy; not neon, not corporate.
- **Palette (light, lead):** lilac `#EFE9FF` (page), print white `#FFFFFF` (polaroid frames, cards), lilac-deep `#E3D9FF` (surface-2: rails, chips, tabs), aubergine `#2B1A4F` (text, outlines, sticker shadows, dark bands), hot pink `#FF4F8B` (brand: primary buttons with **aubergine text** (passes AA), stickers, highlights), pink text `#B0124F` (pink words on lilac/white, AA), mint `#7CF2C8` (success, "added", tier stickers, aubergine text), muted `#5E5180`, hairline `#D6CBF5`.
- **Palette (dark):** aubergine night `#150C29` (page), card `#201539`, surface-2 `#2B1F4A`, text `#F3EEFF`, muted `#B7A9DC`, pink `#FF5E96` (night text on pink buttons), pink text `#FF86B0`, mint `#7CF2C8`, hairline `#3A2C5E`. Polaroid frames become bone `#F4EEFF` with aubergine captions so they still feel printed.
- **Type:** Unbounded 700–800 for headlines (tight, slightly wide, −0.03em), Unbounded 600 for prices, follower numbers and sticker words; Plus Jakarta Sans 400–700 for body and UI. Handles (`@rannaghor.ruposhi`) in Jakarta 700.
- **Polaroid card (signature):** white frame (12px sides, 44px bottom lip) around a square or 4:5 photo, caption on the lip: creator name in Unbounded + handle + city; a small tilt (−4° to +4°, from the creator id so it is stable); a tier sticker (round, mint or pink, thick aubergine outline, rotated) overlapping a corner; niche tags as small pill stickers. Hover or focus: straightens to 0°, lifts 6px, shadow deepens. The shortlist heart is a round sticker button on the photo.
- **Sticker badge:** circle or pill with 2px aubergine border and a hard `3px 3px 0` aubergine shadow, Unbounded 600 caps, rotated −8° to +8°. Used for tiers (NANO, MICRO, MID, MACRO), "Sample", "Bangla", "New on board", niche count and "Shortlisted".
- **Hero signature:** a huge two-line headline across the full width ("Find the creator / your brand fits."), then a **fanned stack of 5 tilted polaroid creator cards** in the centre (featured creators from data, rotated −12° to +12°, overlapping) that **shuffle on a timer** (every ~3.5s the top card slides out, flips behind and the stack re-fans), with floating niche stickers around it, a pill **search bar** with niche quick-chips under the fan, and two short side notes on wide screens (left: "24 sample creators · 10 niches"; right: shortlist and brief shortcuts). Pause/Play control, pause on hover/focus; reduced motion → static fan. On mobile the fan shrinks to 3 visible prints and the side notes stack below.
- **Layout signature:** `rounded-3xl` panels, **horizontal creator rails** (scroll-snap, edge fades, prev/next buttons) grouped by niche, sticker-studded section labels, a dark aubergine band for the "for creators" section, and the **package builder** laid out like a pin-board: line-up prints on the left, receipt-style estimate with dotted leaders pinned on the right.
- **Motifs:** washi-tape strips on section labels (CSS), dotted pin holes, marker underline on key words (pink, CSS), tiny star and heart doodles (inline SVG).

## Pages and functionality
### `index.html`
1. Header: Creators, Niches, How it works, Packs, For creators, Shortlist (count badge), theme toggle, "Build a brief" CTA.
2. Hero (polaroid fan + search + quick chips + honesty line "Sample creators and rates. The team confirms every collab.").
3. Facts strip from data: sample creators, niches, cities, platforms covered.
4. **Niche stickers:** 10 large rotated stickers (icon + name + creator count) → `/creators?niche=<id>`.
5. **Creator rails:** 3 rails (Food & home kitchens, Beauty & fashion, Tech & study) of polaroids with shortlist toggles, plus "New on the board" rail (creators with `joinedDaysAgo ≤ 30`).
6. How it works for brands: 4 steps (discover → shortlist → build a brief → the team confirms dates, contracts and posting on WhatsApp).
7. **Starter packs:** 3 packs (Launch Spark, Micro Wave, Headliner) showing line-up avatars, deliverables, the live sample estimate from current creator rates and "Start from this pack" → `/campaign?pack=<id>`.
8. Disclosure promise: every paid post is labelled (#ad / paid partnership); no fake followers bought; sample numbers labelled.
9. For creators band (dark): why join, what the team takes (service fee from the brand, not from the creator's rate), "Apply to join" → `/join`.
10. FAQ (brand questions), big footer.

### `creators.html`
- Search (name, handle, niche, city, style tags; synced to `?q=`), filters: niche (`?niche=`), platform, tier, city, language (Bangla / English / both), starting rate band (under ৳5,000 · ৳5,000–20,000 · ৳20,000–60,000 · above ৳60,000); sort: recommended (featured first), lowest starting rate, largest audience, highest sample engagement, newest.
- Removable active-filter chips, `aria-live` result count, reset, designed empty state with suggestions; filters remembered in `im.filters.v1`. Mobile: filters in a bottom sheet with "Show N creators".
- Grid of polaroid cards: tier sticker, niches, top platform with sample audience, "from ৳…" starting rate, shortlist toggle, "Add to brief" quick button (adds the creator with their cheapest deliverable ×1).
- Shortlist drawer (from header badge on every page): prints of shortlisted creators, remove, "Add all to brief", clear with confirm.

### `creator.html?id=...`
- Unknown or missing id → designed not-found state with links back.
- Profile hero: large polaroid avatar with tier sticker, name, handle, city, languages, niches, bio, style tags, "On the board since", sample-profile label.
- **Platforms:** per platform the sample audience and sample engagement rate (clearly "sample figures").
- **Audience (sample):** age-band bars, women/men split, top 3 cities, as simple CSS bars.
- **Work wall:** 4 polaroid shots (niche photos) in a tilted grid; keyboard lightbox (arrows, Esc, counter, focus return).
- **Rate card:** the creator's deliverables (of 6 types) with sample price, what each includes and turnaround; quantity steppers (0–5) and "Add to brief" that writes those quantities into the brief store; shows "In your brief" state.
- "Good for" campaign ideas (from niche), collab types done (generic, e.g. "a skincare launch"), no named brands.
- "Ask the team about <name>" WhatsApp link (prefilled with creator id). Similar creators rail (same niche, then same city).
- Sticky mobile bar: Shortlist / Add to brief.

### `campaign.html`
- **Start from a pack** (3 packs, `?pack=<id>` preselects; replacing a non-empty line-up asks to confirm) or from the shortlist ("Add shortlisted").
- **Line-up:** each creator as a small polaroid row with deliverable quantity steppers (only deliverables they offer), line total, remove. Max 8 creators. Empty state with links to the directory and packs.
- **Add-ons:** paid-ads usage rights 30 days (20% of creator fees), rush go-live within 5 days (15% of creator fees), script & brief writing (৳3,000 per creator), product send-out & return (৳400 per creator), campaign report (৳5,000 once).
- **Campaign details:** brand/business name, contact person, mobile, email (optional), product category, goal (awareness, launch, sales push, app installs, event footfall), start date (≥ today + 3 days), duration (1–8 weeks), budget (optional, ৳), notes (max 300 chars with counter), consent checkbox (sample rates; the team confirms).
- **Live estimate** (receipt with dotted leaders, `aria-live`): creator fees, add-ons, marketplace service fee (10%, 8% from 5 creators), VAT 15% on service fee + add-ons, estimated total; over-budget warning with the difference; "sample rates" label. Draft saved in `im.brief.v1`.
- Submit → validation (at least 1 creator with 1 deliverable, name, BD mobile, email format if given, category, goal, start date range, weeks, consent) → reference `IM-YYMMDD-XXXX` → opens WhatsApp → success screen with the message, "Open WhatsApp again", "Copy message", "Start a new brief"; last 10 refs in `im.sent.v1`. Success text: *a brief, not a booking; nothing is paid or confirmed until the team replies.*

### `join.html`
- Why join (3 points), what happens next (3 steps), honest notes (no follower-buying, disclosure required, the team never charges creators to join).
- Form: full name, handle, mobile, email (optional), city, niches (1–3 chips), languages, platforms with audience size (checkbox + number per platform, at least one with ≥ 1,000), starting rate for a Reel/short video (৳), links to 1–3 sample posts (URL format), about (max 240), consent. Draft saved in `im.join.v1`.
- Submit → validation → reference → WhatsApp to the creator team → success screen.

### `policy.html` and `README.md`
- `policy.html`: Privacy (`#privacy`), Brand terms (`#brands`), Creator terms (`#creators`), Disclosure & content rules (`#disclosure`), Sample data notice (`#sample`); table of contents synced to scroll.
- `README.md`: brand/colours/fonts, adding creators (rates, platforms, audience sample, photos), niches and cities, packs and add-ons, fees and VAT, WhatsApp numbers, images and credits, deploy.

## Data and config
Sample sizes: **10 niches**, **6 cities**, **4 platforms**, **4 tiers** (nano 1K–10K, micro 10K–100K, mid 100K–500K, macro 500K+, by largest audience), **6 deliverables**, **24 fictional creators** (6 nano, 10 micro, 6 mid, 2 macro; 4 new within 30 days; 6 featured), **10 FAQs** (6 for brands, 4 for creators), **3 packs**, **5 add-ons**.
```js
// data.js
niches: [{ id, name, short, icon, blurb, ideas: [] }]
cities: [{ id, name }]
platforms: [{ id, name, icon }]          // generic icons only
tiers: [{ id, name, min, max }]
deliverables: [{ id, name, short, includes, turnaround }]  // reel, story, post, video, live, ugc
creators: [{ id, name, handle, city, languages: ['bn','en'], niches: [], bio, styles: [],
             avatar, shots: [], platforms: [{ id, audience, er }],
             rates: { reel: 12000, story: 4000, post: 7000 },   // only offered deliverables
             audience: { ages: [['18–24', 46], ...], women: 62, cities: [] },
             collabs: [], since, joinedDaysAgo, featured, sample: true }]
faqs: [{ q, a, for: 'brand'|'creator' }]
```
```js
// config.js — the owner edits only this
window.CONFIG = {
  brandName: 'Fanfold', tagline: 'Creators, fanned out for your brand.',
  refPrefix: 'IM', whatsappNumber: '8801712000018', creatorWhatsapp: '8801712000018',
  currency: '৳', numberLocale: 'en-IN',
  fees: { serviceRate: 0.10, bulkFrom: 5, bulkRate: 0.08, vatRate: 0.15 },
  addons: [{ id: 'usage', type: 'pct', rate: 0.20 }, { id: 'rush', type: 'pct', rate: 0.15 },
           { id: 'script', type: 'perCreator', price: 3000 }, { id: 'ship', type: 'perCreator', price: 400 },
           { id: 'report', type: 'flat', price: 5000 }],
  packs: [{ id: 'spark', lineup: [{ creator, items: { reel: 1, story: 1 } }] }, ...],
  limits: { maxCreators: 8, maxQty: 5, leadDays: 3, maxWeeks: 8, notesMax: 300, aboutMax: 240, newDays: 30, sentKept: 10 },
  storageKeys: { theme: 'im.theme.v1', shortlist: 'im.shortlist.v1', brief: 'im.brief.v1', filters: 'im.filters.v1',
                 sent: 'im.sent.v1', join: 'im.join.v1' }
};
```
Pricing (pure function `Market.estimate(brief)`, used by packs, the builder and tests):
`creators = Σ rate × qty` · `pctAddons = round(creators × rate)` · `perCreator = price × creators with ≥1 item` · `flat = price` · `service = round(creators × (n ≥ bulkFrom ? bulkRate : serviceRate))` · `vat = round((service + addons) × vatRate)` · `total = creators + addons + service + vat`. Creator rates pass through; the marketplace earns the service fee. Never hardcode any value outside `CONFIG`/`DATA`.

## WhatsApp message shapes
Campaign brief (campaign page):
```text
📸 CREATOR CAMPAIGN BRIEF — Ref: IM-...
🏷️ Brand: ... · Category: ...
👤 Contact: ... · 📞 ... · ✉️ ...
🎯 Goal: ... · 🗓️ Start: ... · ⏳ Weeks: ...
📦 Started from: <pack name>   (only when the line-up came from a pack)
👥 Line-up (3):
1. Name (@handle) — 1× Reel, 2× Story set — ৳...
2. ...
➕ Add-ons: ...
💰 Creators ৳... · Add-ons ৳... · Service ৳... · VAT ৳... · Est. total ৳...
💼 Budget: ৳...
📝 Notes: ...
Sample rates — please check dates and send the final quote.
```
Creator application (join page):
```text
🌟 CREATOR APPLICATION — Ref: IM-...
👤 Name: ... · @handle · 📍 City
📞 ... · ✉️ ...
🏷️ Niches: ... · 🗣️ Languages: ...
📱 Platforms: Instagram 24,000 · YouTube 8,500
💰 Reel from: ৳...
🔗 Links: ...
📝 About: ...
```
Ask about a creator (profile): `👋 Hi Fanfold, I'd like to know more about <name> (@handle, id <id>) for a campaign.`
Only open `wa.me` after the visitor chooses to; skip blank optional lines; keep the encoded text under ~1,800 characters (shorten notes). A floating WhatsApp bubble on every page never overlaps sticky bars or toasts.

## Honesty rules
- The brand and all 24 creators are **fictional**: invented names and handles, stock portraits, no real influencers, celebrities, agencies or brands. Platform names appear only as words describing where content is posted; no platform logos, no claim of partnership.
- Audience sizes, engagement rates, audience splits and rates are **sample figures**, labelled as such wherever they show. No star ratings, reviews, "verified" ticks, "X brands booked" counters, fake availability calendars or "only 2 slots left".
- Nothing is booked, paid, contracted or guaranteed on this site. The estimate is a sample; the team confirms dates, contracts and the final quote on WhatsApp. Success screens say so plainly.
- Every paid post must carry a clear ad label; the site says so in the disclosure section and policy.

## Quality checklist
- [ ] Works with no console errors; all pages share header, footer, bubble, polaroid card and sticker badge.
- [ ] Hero shuffle runs, pauses on hover/focus and with the Pause button, and is static with reduced motion.
- [ ] Directory filters, search and sort give correct counts; chips, reset and empty state work; URL params restore state.
- [ ] Shortlist persists across pages, drops unknown ids, badge and drawer agree.
- [ ] Brief store persists; quantities clamp to 0–5; max 8 creators; pack apply and shortlist import work.
- [ ] Estimate arithmetic (creator fees, % add-ons, per-creator add-ons, flat add-ons, bulk service fee, VAT) is exact and shown identically on packs, builder and message.
- [ ] Brief and application validation, message shapes, blank-field skipping and length limit correct.
- [ ] Both themes polished (polaroid frames, stickers, receipt); toggle saved; no flash.
- [ ] Images: stock portraits and niche shots only, no brands or celebrities; fallbacks and credits complete.
- [ ] Meta, Open Graph, JSON-LD, favicon, README and policy complete; layout checked at 360/768/1024/1440px.

## Output
Build in this order: `index.html` → `creators.html` → `creator.html` → `campaign.html` → `join.html` → `policy.html` → `README.md`. Write files in full (no TODO placeholders). Finish with a short guide to editing creators and their rates, niches, cities, packs, add-ons, fees and the WhatsApp numbers.
