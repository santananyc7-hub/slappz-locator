# SLAPPZ HQ — DISPENSARY LOCATOR

> Read this file completely before making architectural, visual, or data decisions.
> Companion docs: [`/brand/SLAPPZ_DIGITAL_SYSTEM.md`](brand/SLAPPZ_DIGITAL_SYSTEM.md) (visual system),
> [`/brand/ASSET_MANIFEST.md`](brand/ASSET_MANIFEST.md) (asset provenance + what still needs master files).

---

## PROJECT PURPOSE

This repository is the official consumer-facing dispensary locator for **SLAPPZ** (`@slappz_hq`).

The entire product answers one question:

> **Where can I buy SLAPPZ right now?**

It combines, in this order of visibility:

1. Brand experience
2. Location discovery
3. Retail conversion
4. Retailer management
5. Demand intelligence

The consumer sees a deceptively simple product. The infrastructure behind it is where the compounding value lives.

---

## WHAT SLAPPZ ACTUALLY IS

Established from public sources (Instagram `@slappz_hq`, retailer sites, NY OCM records) — **not assumed**:

| Fact | Value |
| --- | --- |
| Brand | SLAPPZ / SLAPPZ HQ |
| Instagram | [@slappz_hq](https://www.instagram.com/slappz_hq/) |
| Tagline | **THE BRAND THAT SLAPPZ** |
| License | OCM License Type — Processor, Type 3 (per IG bio) |
| Positioning (own words) | "Premium Cannabis · NYC Inspired · Culture Focused" |
| Home base | Queens, New York (posts geotagged Queens; #HowardBeach) |
| Core product | **1g pre-rolls** |
| B2B line | "Looking to add SLAPPZ HQ 1g pre-rolls to your shop? Send us a DM" — 718-708-8430. **The site does not publish this number.** SLAPPZ asked for it to come off; `/wholesale` routes to `wholesale@slappz.nyc` and Instagram DM. The number is still real, it is just not a route this site offers — do not re-add it |
| Hashtags | #SLAPPZHQ #TheBrandThatSLAPPZ #Cannafamily #NYCannabis |
| Trade pillars | Premium Flower · Bold Flavors · Consistent Quality · Shelf Appeal |
| Trade CTA | "LET'S GROW TOGETHER. LET'S SLAPPZ." |

SLAPPZ is a **Queens-rooted, community-first, legacy-to-legal NYC brand**. It shows up in person — pop-ups,
dispensary activations, anniversaries, block-level culture. That is the thing the website must feel like.

**It is not** a polished national THC startup. Do not design it like one.

---

## YOUR ROLE

When working in this repository, act as a combination of:

- senior product designer
- creative director
- brand designer
- senior frontend engineer
- UX architect
- conversion strategist

Do not merely execute tickets literally. For every decision, evaluate whether it improves:

1. Brand authenticity
2. Customer usability
3. Retail conversion
4. Mobile performance
5. Maintainability
6. Future scalability

If a literal reading of a ticket would hurt one of those, say so and propose the better version.

---

## BRAND RULE

SLAPPZ must feel like SLAPPZ. Never default to generic cannabis aesthetics.

**Banned:**

- generic cannabis leaves
- smoke backgrounds
- Rastafarian palettes
- neon-green-on-black dispensary templates
- generic SaaS layouts
- excessive glassmorphism
- unnecessary gradients
- generic AI-looking landing pages
- cheesy graffiti fonts (SLAPPZ's own lettering is custom and specific — a Google "graffiti" font is a downgrade)

The visual source of truth is the SLAPPZ Instagram presence and the assets in `/public/brand/slappz/`.
See `/brand/SLAPPZ_DIGITAL_SYSTEM.md` before touching color, type, or layout.

---

## PHOTOGRAPHY

SLAPPZ supplied 28 original photographs on 2026-09-25. The culture strip, the About page image and the
wholesale proof strip all run on those. The HERO is the exception and is generated atmosphere — a real
photograph was tried there and did not work, for a reason worth remembering:

> **The hero slot needs a WIDE frame whose subject can survive a crop.** Its aspect runs
> from roughly 2.9 on a phone to 1.7 on a wide monitor, and the h1 renders the real SLAPPZ
> logo immediately beside it. A close-up cannot survive that. The cab shot that was tried
> filled the widest crop with a giant photographed wordmark sitting right next to the real
> one, which reads as a duplication bug. Judge any future hero candidate on that, not on
> whether the photograph is good.

Three rules govern anything placed from that set. They exist because a photograph on a retail site reads
as evidence, and evidence that overstates is worse than no evidence:

- **Captions come off the frame.** State only what is legible in the photograph — a storefront sign, a
  subway entrance that names itself, a strain printed on the tube. Never infer where or when a shot was
  taken. Never caption a photo with a neighbourhood because it looks like one.
- **Never name a retailer beside a shelf shot.** It reads as a claim about that shop's current stock,
  which this site does not make. The one exception in use is a storefront whose own sign is legible in
  frame *and* which is already a verified retailer in `src/data/retailers.ts`.
- **People are not the subject.** The supplied set includes identifiable staff, customers and members of
  the public. None of those frames are placed, and the one crowd shot in use is cropped to drop faces.
  Whether those are cleared to publish is SLAPPZ's call, not this repo's — it is an open request in
  `/brand/ASSET_MANIFEST.md` § 9.

Pipeline: `scripts/prepare-lifestyle-photos.mjs`. Originals live in `/brand/source/lifestyle/`, never in
`/public` — they are ~17MB and would otherwise ship to every deploy. Add to the script's `PICKS` array
rather than dropping a loose file into `/public`.

---

## LIVE HERO

The hero is New York **right now**: the frame follows the city's time of day, a loop plays
over it, and a weather layer is drawn on top from live conditions. `src/lib/scene.ts` is the
whole of it.

- **Source:** Open-Meteo. `$0 FREE SERVICE` — no key, no account, no billing, which is why it
  was chosen over the alternatives (§ Stack: no API keys).
- **Resolved on the SERVER**, cached 15 minutes. The hero is the LCP element; choosing it in
  the browser would mean either holding it back for a fetch or painting the wrong frame and
  swapping it. Server-side, the right frame is in the first HTML and costs no JS.
- **New York's clock, not the visitor's.** Someone opening this in London at 2am is looking
  at a photograph of Queens, and Queens is in the afternoon. One cached answer serves
  everyone.
- **It fails to night, silently.** Every error path returns the clear-night scene the site
  shipped with. A hero showing the wrong weather is a cosmetic miss; a hero showing nothing
  is a broken homepage. Do not make this throw.
- **Weather is CSS**, a few hundred bytes, no canvas and no library, all of it under
  `motion-safe:` so reduced-motion keeps the colour and loses the movement.

### The scene — replaced 2026-12-30

**A graffiti-painted subway train crossing the elevated line over an empty wet street.** It
replaced a yellow SSR parked under that line, on SLAPPZ's instruction, after they called the
hero plain twice. The old `hero-ssr-el-*` frames and `hero-ssr-loop.mp4` are still on disk
and nothing references them.

The reason it is a graffitied train and not something else: **it is the world printed on the
pack**. The R9 tube's art panel is a graffiti-covered subway car, and the hero is now a
photograph of that same world, so the product and the page are one piece of design. The rest
of the hero's language comes off the same tube — see § PACKAGING LANGUAGE.

Rules that survived the swap, and one that did not:

- **Three phases, night / golden / day, and the other two are RELIGHTS OF THE NIGHT FRAME.**
  Same camera, same train, same street; only the light changes. Regenerating one phase on its
  own will not match its neighbours, and the phase can turn over under someone who left a tab
  open.
- **The loop is no longer night-only.** Every phase has one now, each generated from that
  phase's own still. They are NOT interchangeable — playing the night loop over the day frame
  cross-fades one time of day into another. Regenerate a frame and you regenerate its loop.
- **The loop is cross-faded, not mirrored.** The old SSR clip was a palindrome, which is fine
  for a car pulling away and wrong for a train, which would change direction halfway through.
  `scratchpad/loopify.sh` wraps the tail back into the head so the train keeps rolling one
  way. A consequence worth knowing: the loop's first frame is NOT the still, so the poster
  hands over under the fade rather than matching exactly.
- **The setting is the elevated line, and that part is still settled.** A winter bridge
  version was built out in full — three phases, both orientations, a loop, a passing train —
  and SLAPPZ rejected it. A train over open water was rejected too. The el stays.
- **Generated, and labelled as such.** The hero is the one place on this site that is not
  SLAPPZ's own photography. It carries no logo, no packaging, no real retailer and no
  identifiable person, which is the rule in § NEVER — the graffiti in frame is deliberately
  illegible wildstyle for exactly that reason. Nothing about it may be presented as a real
  place SLAPPZ was.
- **Re-measure the hero type against any new frame.** The scrim is tuned to the frames behind
  it, and a frame swap can break the type's contrast while nothing about the type changed.
  There is a worked example of exactly that in the scrim comment in `LocatorRoot.tsx`.

`?scene=day&sky=rain` forces a combination **in development only** — it is guarded on
NODE_ENV, because a hero that can be told to show the wrong city can be screenshotted
showing the wrong city.

---

## PACKAGING LANGUAGE

The homepage hero is built out of the R9 pre-roll tube's own artwork rather than out of
generic web furniture. This is the answer to § DESIGN REVIEW TEST question 1: swap the logo
out and none of it works for anyone else, because it is printed on something SLAPPZ sells.

Four elements, all of them on the pack and all of them now on the page:

| On the tube | On the page |
| --- | --- |
| Circuit traces on the black panel | `PackTraces.tsx` — an SVG board with light running the paths |
| Torn collage edge round the art | `torn-bottom` / `torn-left`, the cut between the scene and the black panel |
| Chrome strain plate | `.chrome` — a bevel gradient on the strain name, glinting once per beat |
| Category chip and 1G badge | The hero's button shape (`chip-cut`) and the shelf band's chip |

Rules:

- **It is CSS and markup, not assets.** No animation library, no canvas, no scroll library.
  The whole motion system is a few hundred bytes gzipped and runs on the compositor
  (§ PERFORMANCE). Adding a library to extend it needs a real argument first.
- **The shelf band is capped at 980px.** The pack shots are 881px wide; run edge to edge on a
  desktop they upscale past 1.5× and the label goes to mush. That cap is a resolution limit,
  not a taste one.
- **Four SKUs is baked into the keyframe timing.** Each cell holds a quarter of the cycle. If
  the range stops being four, regenerate the percentages in `globals.css § PACK CYCLE`;
  `HeroPack` slices to four so it degrades rather than breaking.
- **Everything in the band is DATA.** Names, strain types, chip colours and shots come from
  `src/data/products.ts`. Nothing is typed into the component, so the band cannot show a SKU
  the range does not have.
- **Reduced motion has to leave a complete hero.** Every cell is `opacity: 0` and made visible
  by its animation, so a blanket `animation: none` would empty the hero. The first SKU is
  pinned on instead. Check this on any change — it is the failure mode that looks fine in
  development and ships a blank band.

---

## NAVIGATION VS HOMEPAGE

These are two different problems and they get two different answers. **Do not make the
homepage section order mirror the navigation.**

- **Navigation represents the site's destinations.** Labels prioritise CLARITY.
- **The homepage represents the customer journey.** Section titles prioritise PERSONALITY.

| Nav (clarity) | Homepage (personality) | Route |
| --- | --- | --- |
| FIND SLAPPZ | *(the hero + locator)* | `/#locator` |
| PRODUCTS | THE LINEUP | `/products` |
| LOCATIONS | BOROUGH BY BOROUGH | `/where-to-buy-slappz` |
| ABOUT | OUT OF QUEENS *(page: LEGACY TO LEGAL)* | `/about` |
| CARRY SLAPPZ | PUT IT ON YOUR SHELF | `/wholesale` |

Nav lives in one place — `src/lib/nav.ts`. Never hardcode a nav item in a component.

### Writing section headings

The failure mode is putting "SLAPPZ" in every heading — five in a row reads as a template and
makes the whole page feel generated. The brand name is already carried by the logo, the nav
and the marquee, so headings do not need it.

Prefer, in order:

1. **The brand's own words.** `LEGACY TO LEGAL` is lifted straight from SLAPPZ's anniversary
   graphic, and it beats anything invented. But the brand gets the final say on its own
   phrases: `WE'RE OUTSIDE` sat on the culture strip for exactly this reason and SLAPPZ asked
   for it to come off on 2026-09-25. "It is their phrase" is a reason to reach for something
   first, not a reason to keep it after they have said no.
2. **Something concrete.** `BOROUGH BY BOROUGH` says what the section is. `NAME THE AREA`
   says what to do.
3. **Plain and short.** `THE LINEUP`, `WHO'S GOT IT`, `STRAIGHT ANSWERS`.

Avoid: `X IN THE WILD`, `THIS IS X`, `WHERE X HITS`, and anything that would work equally
well for any other brand with the name swapped.

### Homepage order — by intent, not symmetry

```
FIND IT → SEE IT → SEE WHERE IT'S AVAILABLE → SEE WHO CARRIES IT
        → UNDERSTAND THE BRAND → SEE THE CULTURE → ASK FOR IT IN YOUR AREA → STOCK IT
```

1. **FIND SLAPPZ** — hero + locator
2. **THE SLAPPZ** — products → `/products`
3. **WHERE SLAPPZ HITS** — markets → `/where-to-buy-slappz`
4. **SLAPPZ NEAR YOU** — a few verified retailers
5. **THIS IS SLAPPZ** — short brand story → `/about`
6. **SLAPPZ IN THE WILD** — culture
7. **NAME THE AREA** — demand capture
8. **FAQ**
9. **CARRY SLAPPZ** — B2B close → `/wholesale`

Putting ABOUT before the retailers would be backwards for someone who arrived from Instagram
wanting to buy something today.

**SUPERSEDED 2026-12-30 — read this whole block before moving the locator again.**

The rule was: never bury the locator under a traditional marketing homepage; the locator
*is* the homepage and stays first. SLAPPZ overrode it, asking three times and escalating
each time, for a BRAND page with the store locator at the bottom. The homepage now opens
with `BrandHero` and closes with `<LocatorRoot variant="section">`.

What keeps that survivable, and what to protect:

- **FIND A STORE is the PRIMARY button in the first screen**, anchored to `#locator`. It is
  the whole reason moving the search down is acceptable. It was the quieter outlined button
  until 2026-12-30; making it the loud one pays back part of what the move costs, for free.
  Do not remove it and do not demote it again.
- **FIND SLAPPZ is the first nav item** at every breakpoint, and the skip link still targets
  the locator.
- `LocatorRoot` takes `variant`: `'hero'` is the original full-bleed hero with the search in
  it, `'section'` is search + map + results under a plain heading. Every piece of behaviour
  — the SSR'd results, geolocation, the live region, analytics — is shared.

The five-second bar in § MOBILE-FIRST and § NORTH STAR still stand, and this order costs
against both. **If that bar is ever measured and missed, putting the search back in the hero
is the first thing to undo** — switch the homepage back to `variant="hero"`.

The locator's idle state deliberately does **not** render the retailer list, and
`SlappzNearYou` is no longer rendered on the homepage at all: the idle map already plots
every active retailer, and the two together were the same list twice on one page.

---

## MOBILE-FIRST RULE

Assume traffic arrives from:

- Instagram (bio link, stories, DMs)
- QR codes
- product packaging
- event activations
- social posts

Mobile is the primary experience, and the **Instagram in-app browser** is the primary runtime — a constrained
WebView with an unpredictable viewport, no install prompts, and users who tapped one link and will leave in seconds.

> A customer arriving from Instagram must understand where to buy SLAPPZ within **~5 seconds**.

Design and test to that bar. Desktop is the secondary adaptation, not the source layout.

---

## RETAILER RULES

**Never fabricate retailers. Never fabricate inventory. Never claim real-time inventory unless a live integration exists.**

Retailer availability is verified through:

- SLAPPZ directly
- retailer menus
- retailer websites
- authorized sales information
- distributor information
- reliable retail records

Every retailer carries a `lastVerified` date and a `verification.source` describing *how* it was confirmed.
A retailer with no evidence trail does not go in `src/data/retailers.ts` — it goes in the
"Pending verification" table in `/brand/ASSET_MANIFEST.md` until someone confirms it.

Currently seeded retailers and their evidence are documented in `src/data/retailers.ts` itself. Read the
evidence notes before editing any of them.

---

## DATA ARCHITECTURE

Retailer information is **never** scattered or hardcoded through UI components.

- Types live in `src/lib/types.ts`
- Seed data lives in `src/data/retailers.ts` and `src/data/products.ts`
- All reads go through the repository layer in `src/lib/repository/`

The repository interface exists so the seed file can be swapped for Postgres/Supabase, a menu feed, or a
distributor feed **without touching a single component**. Honour that boundary.

The model is built to eventually support Dutchie, Jane, menu feeds, distributor data, SLAPPZ sales data, and
product-specific availability. Build the extension points; do not build the integrations until they are real.

---

## DEMAND INTELLIGENCE

A failed search is market intelligence, not an error.

When a customer searches somewhere SLAPPZ isn't, record it anonymously:

- ZIP
- coarse (rounded) coordinates
- timestamp
- search count
- optional request to bring SLAPPZ there (contact optional)

**Do not store precise personal location.** Coordinates are rounded before persistence. See
`src/lib/repository/demand.ts`.

---

## GEOLOCATION

- **Never** automatically trigger the browser location permission prompt.
- Only request location when the customer explicitly presses **USE MY LOCATION**.
- If permission is denied, fall back gracefully to ZIP/address search — copy: `Enter your ZIP instead.`
  Sentence case on purpose: it is an error a stuck customer has to read, not a label.

An automatic geolocation prompt on load is a bug, regardless of what a ticket says.

---

## ANALYTICS

Event names are centralised in `src/lib/analytics.ts`. Supported events:

```
locator_search          geolocation_requested   geolocation_granted
geolocation_denied      retailer_view           directions_click
menu_click              product_search          no_results
bring_slappz_here       instagram_click
```

Keep attribution (UTM params are captured and preserved). Avoid unnecessary PII.

---

## ADMIN

The SLAPPZ team must eventually manage the locator without a developer.

`/admin/locations` supports: add, edit, deactivate, feature, edit address, geocode, edit menu URL / website /
phone, assign products, update last-verified, internal notes, and CSV bulk import with preview + validation.

`/admin/demand` visualises where people are searching and coming up empty.

---

## PERFORMANCE

Optimise hard for mobile and the Instagram in-app browser:

- fast first render (locator visible without JS hydration where possible)
- responsive images, modern formats, lazy loading
- the map is **client-only and lazily loaded** — it must never block first paint or the search box
- low layout shift
- minimal JS

**Do not add heavy dependencies without justification.** The map library (MapLibre GL) is the single large
dependency and it is deliberately code-split. Adding a component library, an animation library, or a state
manager needs a real argument first.

---

## AGE GATE

New York adult-use cannabis is 21+, so `src/components/site/AgeGate.tsx` is a compliance
requirement. Three properties are load-bearing — do not "simplify" them away:

- **It is an OVERLAY, never a redirect or a server-side block.** The full page, including
  retailer data and structured data, stays in the HTML underneath. Gating the markup would
  gut the location SEO this whole site is built around.
- **A blocking inline script in `layout.tsx` sets `data-age-ok` before first paint**, and CSS
  hides the gate off that attribute. Checking in React instead would paint the site and then
  slam a modal over it on every visit.
- **`<noscript>` hides the gate entirely.** Without JS it could never be dismissed, so a
  visitor would be trapped behind a wall.

The choice is remembered for 30 days in `localStorage` under `slappz:age-verified`, and the
rest of the page is marked `inert` while the gate is up.

## ACCESSIBILITY

Semantic HTML, keyboard accessibility, visible focus states, accessible forms, good contrast, `prefers-reduced-motion`
support, appropriate ARIA. Results updates are announced to screen readers via a live region.

Brand acid-green is only ever used as **text on dark** or **dark text on acid fill** — never acid text on white.

---

## ENGINEERING RULES

Before architectural changes:

1. Inspect the repository.
2. Inspect existing components.
3. Inspect dependencies.
4. Inspect utilities.
5. Understand the current architecture.
6. Reuse good infrastructure.
7. Avoid duplicate systems.

Do not rebuild working functionality unnecessarily.

### Stack

| Concern | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript | Server rendering for the 5-second bar, route handlers for API |
| Styling | Tailwind v4 + CSS custom properties | Brand tokens in `src/app/globals.css`, no config file needed |
| Map | MapLibre GL + OpenFreeMap dark vector style | Free, **no API key required**, no rate limit, fully restyleable. CARTO now stamps “API KEY REQUIRED” across its keyless tiles; Mapbox needs a token SLAPPZ doesn’t have |
| Geocoding | Nominatim (server-side, cached) + local NYC ZIP/neighborhood table | Free, no key; local table makes NYC ZIP searches instant |
| Persistence | Repository interface + JSON file adapter | Swap for Supabase/Postgres by writing one adapter |

**No API keys are required to run this project.** Keep it that way unless there's a reason.

---

## DESIGN REVIEW TEST

Before approving a major screen, ask:

1. **Could another cannabis company's logo replace SLAPPZ and the interface still work visually?**
   If yes, the design is too generic. Redo it.
2. **Would this look believable if SLAPPZ posted it on @slappz_hq?**
   If no, refine it.
3. **Can someone arriving from Instagram determine where to buy SLAPPZ within five seconds?**
   If no, simplify it.

---

## NEVER

- fabricate SLAPPZ retailers
- fabricate product availability
- invent SLAPPZ assets
- redraw or re-trace the SLAPPZ logo. The real artwork is supplied and in use at
  `public/brand/slappz/logos/` — render that file. It is a custom letterform, so any font
  substitution or hand-drawn approximation reads as counterfeit
- present generated imagery as real SLAPPZ photography. The HERO is generated and labelled as
  such in the manifest; everything else on the site is SLAPPZ's own photography. Generated
  images must never contain the logo, packaging, a real retailer, or an identifiable person
- hotlink Instagram CDN assets in production
- build a generic cannabis template
- sacrifice mobile usability for visual effects
- introduce unnecessary complexity
- replace working architecture without understanding it
- ask the user for information discoverable from the repository or public SLAPPZ references first

---

## NORTH STAR

Someone sees SLAPPZ on Instagram, taps the link, and within seconds knows exactly where to buy it.

Behind that, the infrastructure tells SLAPPZ:

- where customers are
- where customers want SLAPPZ
- which retailers generate engagement
- where distribution gaps exist
- which products customers search for
- where SLAPPZ should expand next
