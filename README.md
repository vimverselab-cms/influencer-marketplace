# Fanfold

An influencer marketplace theme for Bangladesh in a playful "Creator Polaroid" look: a shuffling fan of tilted polaroid creator prints, sticker badges, horizontal creator rails, a filterable creator directory with a shortlist drawer, creator profiles with sample reach, audience and a rate card, a campaign package builder with starter packs and a live receipt-style estimate, and a creator application form. Every creator, number and rate is a fictional sample; briefs and applications go to WhatsApp and nothing is booked or paid on the site.

**Live preview:** https://vimverselab-cms.github.io/influencer-marketplace/

An [Astro](https://astro.build) theme for the Vimverse Lab CMS. Pages: `/`, `/campaign`, `/creator`, `/creators`, `/join`, `/policy`.

## Fanfold — influencer marketplace theme

A bright, playful theme for a creator marketplace in Bangladesh. The look is "Creator Polaroid": a lilac pin-board with aubergine outlines, hot-pink and mint stickers, and every creator drawn as a tilted polaroid print. Brands discover creators, shortlist them, build a campaign brief with a live estimate and send it on WhatsApp; creators apply to join. Nothing is booked, contracted or paid on the site.

All 24 creators, handles, audience figures, engagement rates, audience splits and rates in the sample data are fictional. Portraits and content photos are free stock photos that do not show the people named. Replace them before going live.

## Pages

| Route | What it does |
|---|---|
| `/` | Fan of five featured polaroids that shuffles every few seconds (pause button, pauses on hover and focus, static with reduced motion), search with niche chips, facts strip, a wall of ten niche stickers, four creator rails (food, beauty and fashion, tech and study, new on the board), how it works, three starter packs with live estimates, the ad-label promise, a creators band and FAQ |
| `/creators` | Search (`?q=`), niche (`?niche=`), platform, tier, city, language and starting-rate filters, five sorts, removable chips, a live count, a designed empty state, URL sync and filters remembered on the device. On mobile the filters open as a bottom sheet |
| `/creator?id=ruposhi-kitchen` | Profile print with tier sticker, bio, styles and facts, platforms with sample audience and engagement, sample audience split, a work wall with a keyboard lightbox, a rate card with quantity steppers that write into the brief, campaign ideas, collab types, an "ask the team" WhatsApp link and similar creators. Unknown ids show a designed not-found state |
| `/campaign` | The package builder: start from a pack (`?pack=spark`) or the shortlist, set deliverable quantities per creator (up to 8 creators, 0–5 of each), pick add-ons, fill in campaign details, and watch a receipt-style estimate with service fee, VAT and a budget check. Sends the brief on WhatsApp with a reference `IM-YYMMDD-XXXX` |
| `/join` | Creator application: niches, languages, platforms with audience size, starting rate, sample links and about, with a saved draft, validation and a WhatsApp message to the creator team |
| `/policy#disclosure` | Privacy, brand terms, creator terms, ad labels and content rules, and the sample-data notice, with a table of contents synced to scroll |

## Customise

- **Page text** (headlines, section copy, steps, promise, policy wording) is edited in the CMS. Each page is `src/pages/<page>.astro` with its texts in `content/data/<page>.json` and SEO fields in `content/seo/<page>.json`.
- **Owner settings**: `public/assets/js/config.js` holds the brand, tagline, reference prefix (`IM`), the brand WhatsApp number (`whatsappNumber`) and the creator WhatsApp number (`creatorWhatsapp`), contact details, the fees (`serviceRate`, `bulkFrom`, `bulkRate`, `vatRate`), add-ons, starter packs, campaign goals and categories, directory rate bands, limits and storage keys (prefix `im.`). Read everything through `CONFIG`.
- **Business data**: `public/assets/js/data.js`.
  - `niches`: `{ id, name, short, icon, blurb, ideas }`; `cities`: `{ id, name }`; `platforms`: `{ id, name, icon }` (use generic Lucide icons, not platform logos).
  - `tiers`: `{ id, name, min, max, range }`. A creator's tier comes from their largest audience on one platform.
  - `deliverables`: `{ id, name, short, icon, includes, turnaround }` (reel, story, post, video, live, ugc).
  - `photos`: a map of key → `{ id, alt }` for niche shots. Write the alt text to match the photo.
  - `creators`: `{ id, name, handle, city, languages, niches, bio, styles, avatar, shots, platforms: [{ id, audience, er }], rates: { <deliverable id>: taka }, audience: { ages, women, cities }, collabs, since, joinedDaysAgo, featured, sample }`. Only deliverables listed in `rates` are offered. `ages` are percentages for `ageBands` and should add up to 100.
  - `faqs`: `{ q, a, for: 'brand' | 'creator' }`.
- **Hero fan**: the first five creators with `featured: true`.
- **Packs**: each pack in `config.js` lists `lineup: [{ creator, items: { reel: 1 } }]` and optional `addons`. The pack price shown anywhere is always worked out from the current creator rates.
- **Colours and fonts**: CSS variables at the top of `public/assets/css/style.css` (`:root` light, `.dark` night) and `public/assets/js/tailwind.config.js`. The CMS theme colours are the light values. Fonts are Unbounded (headings, numbers, stickers) and Plus Jakarta Sans (body).
- **Images**: Unsplash photo ids in `data.js` (`Market.photo()` builds the URL). Use generic stock portraits of everyday people (no celebrities or real influencers) and niche photos without brands. List every photo in `CREDITS.md`.

## How the hand-offs work

Nothing is sent until the visitor presses a button; WhatsApp then opens with a prefilled message that they send themselves.

- **Campaign brief** (to `whatsappNumber`): reference, brand and category, contact, goal, start date and weeks, the pack it started from, the line-up with deliverables and line totals, add-ons, the estimate lines, budget and notes.
- **Creator application** (to `creatorWhatsapp`): reference, name, handle, city, contact, niches, languages, platforms with audience, starting Reel rate, links and about.
- **Ask about a creator** (profile): a short question naming the creator and id.

Blank optional lines are left out, and long notes are shortened so the encoded message stays under about 1,800 characters. Success screens say plainly that this is a brief or an application, not a booking.

## Prices and estimates

`Market.estimate(brief)` in `market.js` is the single pricing engine:

- Creator fees: each creator's rate × quantity (these pass through to the creators).
- Add-ons: percentage add-ons (`type: 'pct'`) are a share of creator fees; `perCreator` add-ons count creators with at least one deliverable; `flat` add-ons are charged once.
- Service fee: `serviceRate` of creator fees, or `bulkRate` from `bulkFrom` creators.
- VAT: `vatRate` on the service fee plus add-ons. All amounts are rounded to whole taka.

## Sell this theme: checklist

- Replace the brand, logos (`public/assets/img/logo-light.svg`, `logo-dark.svg`, `favicon.svg`), contact details and both WhatsApp numbers.
- Replace every sample creator with real, consenting creators, their own photos and their verified figures, and remove the "sample" labels only once the figures are real.
- Set your own fees, add-ons, packs and VAT in `config.js`, and check the fee table wording on the policy page.
- Rewrite the policy page with your own privacy, brand and creator terms.
- Keep the honesty rules: every paid post labelled as an ad, no ratings, "verified" ticks or availability you cannot back up.
- Check both themes, the 360px layout and the WhatsApp messages on a real phone before launch.

## 1. Fork

Open https://github.com/vimverselab-cms/influencer-marketplace and press **Fork**, choosing your own account or organization.
A fork of a public repository is also public.

## 2. Install in the CMS with the GitHub App

1. Sign in to your CMS admin as the site admin.
2. Open **Setup** and press **Connect GitHub**.
3. Install the CMS GitHub App on the account that holds your fork, and give it access to that repository.
4. Choose **Choose existing**, pick the fork and finish the wizard. The CMS detects the theme by
   `cms.config.json` and `src/cms/`, so it installs nothing over your files.
5. At the deploy step choose **hosting platform deploys it**.
   Leave **Run the CMS checks on GitHub Actions** off. This theme uses pnpm, and the workflows the CMS writes
   (CI, SSH, FTP) use npm. For your own server, use the files in `workflows/` of this repository instead.

One CMS admin manages one site, and one repository can belong to only one site.

## 3. Deploy

### GitHub Pages (already set up)

The workflow `.github/workflows/pages.yml` publishes the site on every push to `main`. In your fork open
**Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**, then run the workflow once from the
**Actions** tab. The address is `https://<your-account>.github.io/<repository>/`. If you add a custom domain under
**Settings → Pages**, the next run builds for the domain automatically.

### Vercel

1. At https://vercel.com/new import your fork. Vercel detects Astro (install `pnpm install`, build `pnpm build`, output `dist`).
2. Set the Node.js version to 22.
3. Add these environment variables, then deploy (no base path is needed):

| Variable | Value |
|---|---|
| `PUBLIC_SITE_URL` | your address, for example `https://www.example.com` |
| `PUBLIC_CMS_ADMIN_ORIGINS` | optional. The CMS admin addresses allowed to edit visually. Not set, `https://8000.syedamirali.me` and `https://cms.vimverselab.com` are allowed. Set your own list to replace them, or `none` to allow no admin |

## 4. Custom domain

1. In the Vercel project open **Settings → Domains** and add your domain.
2. At your DNS provider create the records Vercel shows (usually an `A` record for the root domain and a
   `CNAME` for `www`). Vercel issues the HTTPS certificate when they resolve.
3. In the CMS open **Settings → Live address** and enter the same address. Redeploy if you changed
   `PUBLIC_SITE_URL`.

### Which CMS admins may edit the site

The visual editor only answers a CMS admin whose address is on a list. By default that list is
`https://8000.syedamirali.me` and `https://cms.vimverselab.com`. Change it with the variable
`PUBLIC_CMS_ADMIN_ORIGINS` (comma-separated, replaces the defaults) or switch it off with `none`:

- GitHub Pages: repository **Settings → Secrets and variables → Actions → Variables**, name `CMS_ADMIN_ORIGINS`.
- Vercel: **Settings → Environment Variables**, name `PUBLIC_CMS_ADMIN_ORIGINS`.
- Locally: `.env`, see `.env.example`.

## Edit the content

| What | Where |
|---|---|
| Page texts, links, images | visual editor, stored in `content/data/` |
| Page titles and descriptions | `content/seo/` |
| Colours | `content/globals/theme.json` |
| Niches, cities, platforms, tiers, deliverables, stock photos, creators (rates, platforms, sample audience), FAQs, fees, add-ons, starter packs, rate bands and the WhatsApp numbers | `public/assets/js/config.js` and `public/assets/js/data.js` (not editable in the CMS) |

All businesses, people and organisations shown are fictional samples. Before going live, replace the sample names,
phone and WhatsApp numbers, addresses, prices and photos.
The photos load from free stock libraries; each one is listed in [CREDITS.md](CREDITS.md).

## Licence

The theme is released under the [MIT licence](LICENSE). Third-party images, fonts, icons and libraries are not
covered by it and keep their own licences.

## Develop

Needs Node.js 22.12 or newer and [pnpm](https://pnpm.io) 10.

```bash
pnpm install
pnpm dev
pnpm cms:check && pnpm build
```

Rules for developers and coding agents are in [AGENTS.md](AGENTS.md), and how the site works with the CMS in [CMS.md](CMS.md).
