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
| Core product | **1g pre-rolls** — the range today, NOT what the brand is. SLAPPZ, 2026-12-31: "keep the brand open, we're not a 1g preroll brand". Copy that says what SLAPPZ *is* (About, the locator eyebrow, metadata, structured data) says premium cannabis out of Queens and names no format. Copy about a product or the current range can still say 1g pre-roll |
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

> **The hero slot needs a WIDE frame with dark, empty space on one side.** Its aspect runs from 0.67 on a
> phone to 3.9 on a wide monitor while its height barely moves, and the h1 renders the real SLAPPZ logo
> over the left of it. A close-up cannot survive that. The cab shot that was tried filled the widest crop
> with a giant photographed wordmark sitting right next to the real one, which reads as a duplication bug.
> Judge any future hero candidate on that, not on whether the photograph is good.

Three rules govern anything placed from that set. They exist because a photograph on a retail site reads
as evidence, and evidence that overstates is worse than no evidence:

- **Captions come off the frame.** State only what is legible in the photograph — a storefront sign, a
  subway entrance that names itself, a strain printed on the tube. Never infer where or when a shot was
  taken. Never caption a photo with a neighbourhood because it looks like one.
- **Never name a retailer beside a shelf shot.** It reads as a claim about that shop's current stock,
  which this site does not make. The one exception in use is a storefront whose own sign is legible in
  frame *and* which is already a verified retailer in `src/data/retailers.ts`.
- **People are not the subject.** The supplied set includes identifiable staff, customers and members of
  the public. None of those frames are placed, and the one crowd shot in use (Midtown) is cut above the crowd altogether. It was first cropped only to "drop most of the faces", which left one man in profile and in focus, and SLAPPZ asked for him out — crop to no faces, not to fewer.
  Whether those are cleared to publish is SLAPPZ's call, not this repo's — it is an open request in
  `/brand/ASSET_MANIFEST.md` § 9.

**Two tiles are retouched, and it is recorded** (2026-12-31). The Midtown and Penn Station
frames in WE SHOW UP had a delisted Run 01 tube in the hand; SLAPPZ asked for the Run 02 pack
in them. `scripts/build-street-swaps.mjs` does it, and three things about it matter:

- **The size comes from the render, not from a generator.** SLAPPZ sent the first attempt
  back: an image model asked to swap the tube drew it 15–20% too slim. The real render is
  now placed by arithmetic at 5.04 : 1 and the old tube's length — "just a bit wider than
  the plastic original" — and the model only blends it in. The script warns if a blend
  comes back with different proportions.
- **The label on the tube is the supplied artwork.** It is laid back over the model's
  output from the render file; the model lends shading only. That is what keeps this inside
  § NEVER's rule on redrawing the logo.
- **Everything else is the photograph.** Only the tube and the fingertips on it go back
  into the original frame. These tiles are still not evidence that a Run 02 tube was at
  either place, and § ASSET_MANIFEST 3 says so.

Pipeline: `scripts/prepare-lifestyle-photos.mjs`. Originals live in `/brand/source/lifestyle/`, never in
`/public` — they are ~17MB and would otherwise ship to every deploy. Add to the script's `PICKS` array
rather than dropping a loose file into `/public`.

---

## LIVE HERO

The hero is New York **right now**: the frame follows the city's time of day, and a weather
layer is drawn over it from live conditions. `src/lib/scene.ts` is the whole of it.

- **Source:** Open-Meteo. `$0 FREE SERVICE` — no key, no account, no billing, which is why it
  was chosen over the alternatives (§ Stack: no API keys).
- **Resolved on the SERVER**, cached 15 minutes. The hero is the LCP element; choosing it in
  the browser would mean either holding it back for a fetch or painting the wrong frame and
  swapping it. Server-side, the right `<picture>` is in the first HTML and costs no JS.
- **New York's clock, not the visitor's.** Someone opening this in London at 2am is looking
  at a photograph of Queens, and Queens is in the afternoon. One cached answer serves
  everyone.
- **It fails to night, silently.** Every error path returns the clear-night scene the site
  shipped with. A hero showing the wrong weather is a cosmetic miss; a hero showing nothing
  is a broken homepage. Do not make this throw.
- **Three frames**, night / golden / day, the same street and truck regenerated at each time
  so only the light changes. **The video loop is night-only** — it was generated from the
  night still, and playing it over a day frame would cross-fade one time of day into
  another.
- **A train passes overhead on the night frame, and the loop is that train moving.** SLAPPZ
  asked for it. The still and the loop are one pair: the loop starts on the night frame, so
  regenerating either without the other breaks the hand-off from poster to video. The train
  runs away from camera along the street and clears frame by the end — it does NOT cross
  open water, which SLAPPZ rejected.
- **The setting is the elevated line, and it is settled.** A winter bridge version was built
  out in full — three phases, both orientations, a loop, a passing train — and SLAPPZ
  rejected it: the elevated-line frames read as the more accurate New York. Do not propose
  moving the hero somewhere else without being asked.
- **The SSR stays in frame, and that is now settled too.** On 2026-12-30 the hero was
  replaced with a graffiti-painted subway train crossing the el over an empty wet street,
  with no SSR in it and a loop on every phase — the reasoning being that the R9 tube's art
  panel is a graffitied subway car, so the hero would be the world printed on the pack.
  SLAPPZ looked at it and asked for the live hero back. Those frames and loops are still on
  disk (`hero-el-train-*`) and nothing references them. If a hero change is asked for again,
  the thing SLAPPZ has twice chosen is **this frame**: the truck under the elevated line
  with a train passing overhead.
- **For Run 02 the camera moved, and nothing else did.** SLAPPZ asked for the Run 02 cover
  to be rebuilt on a brand-new scene (2026-12-30). The subject they have twice chosen was
  kept — yellow SSR, elevated line, train passing — and reshot from knee height on wet
  asphalt: `hero-ssr-low-*`, six stills and a loop. The frames it replaced, `hero-ssr-el-*`,
  stay on disk as the revert target; the site that ran on them is commit `daac2d4`.
- **The train has to sit where the scrim is light — upper RIGHT.** The first low-angle frame
  put it upper left, behind the headline, under 90% black: a train nobody could see, with a
  loop animating it. That is invisible in an image viewer and obvious on the page, so a
  candidate frame gets judged in the hero, under the scrim, before anything is built on it.
- **The loop is built with `scripts/loopify.sh`, 1s fade, at 20fps.** Seedance was given the
  night still as both first and last frame and ignored the last: the train pulls away and
  the clip ends on empty track. That is the motion wanted, so the tail is cross-faded into
  the head as before. The 24fps render is played at 20 so the train takes longer to leave.
- **One train every fifteen seconds, not every five.** Looped as generated the clip read as
  a GIF. `scripts/build-hero-loop.mjs` plays the closed loop three times and covers the line
  with an empty track on the second and third, so the street is quiet for ten seconds
  between trains. The empty track is measured from the clip itself. That was the free
  route; a genuinely longer clip is about 56 Higgsfield credits and was not bought.
- **On a phone the picture is a band across the top, not a backdrop.** The cover stands four
  tubes in the middle of the screen, which is where a portrait frame put the truck: it was
  hidden behind the product, with the train under the headline. Below 1024px the WIDE frame
  now runs full width at the top — logo upper left, train upper right, truck right — and
  the street carries on below it behind the type (`scripts/build-hero-phone-cut.mjs`,
  `HeroScene phone="band"`). Nothing opaque may sit over the top of that band; the train is
  in the frame's first rows, which is why the cover's masthead is desktop-only.
- **The SSR is a hardtop, not a convertible.** Generators default to drawing it open, and
  SLAPPZ caught it on a regenerated frame. Any new frame must state the roof is closed —
  solid roof panel, full windshield frame, windows up — and be checked before it ships.
- **Re-measure the hero type against any new frame.** The scrim is tuned to the frames
  behind it, and a frame swap can break the type's contrast while nothing about the type
  changed. There is a worked example of exactly that in the scrim comment in
  `LocatorRoot.tsx`.
- **The neon flicker runs at dusk and at night, not by day.** The day frame has no lit
  signs in it, so a glow pulsing there has no cause and reads as a glitch. SLAPPZ noticed
  and asked why the daytime hero flickers. Do not turn it back on "for motion".
- **Weather is CSS**, a few hundred bytes, no canvas and no library, all of it under
  `motion-safe:` so reduced-motion keeps the colour and loses the movement.

`?scene=day&sky=rain` forces a combination **in development only** — it is guarded on
NODE_ENV, because a hero that can be told to show the wrong city can be screenshotted
showing the wrong city.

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

**Never bury the locator under a traditional marketing homepage.** The locator *is* the
homepage, and it stays first. Note that the locator's idle state deliberately does **not**
render the retailer list — section 4 carries it, and showing both would be the same list
twice on one page.

> **This rule was overridden and then restored — 2026-12-30.** SLAPPZ asked repeatedly for a
> brand page with the locator at the bottom, and it was built: a `BrandHero` opening screen
> with a market roulette, a `SecondRun` drop section leading with the range, a CSS motion
> layer, and hero furniture rebuilt out of the R9 tube's artwork (circuit traces, torn
> collage edge, chrome strain plate). Then they looked at it and asked to go back to the
> layout that was live, keeping the new range and the live hero. All of it was reverted to
> `933f94c`.
>
> Worth knowing before building it again: the brand-page direction is not untried ground and
> it did not survive contact. If it is asked for a second time, say that it was built and
> rejected, and get agreement on what should be different this time before starting.

---

## RUN 02 HOMEPAGE (live since 2026-12-31)

Built on branch `run-02` and merged to `main` when SLAPPZ said to push it. The homepage is led by the edition: cover → evolution spread → collection →
locator → the rest. Four things about it are easy to break without noticing:

- **`release` in `src/data/editions.ts` drives every availability phrase.** It is
  `coming-soon` because SLAPPZ's own post of 2026-12-30 introduces Sour Power as "Coming
  soon" and nothing public says a Run 02 tube is on a shelf. While it is `coming-soon` the
  site must not say "stocked", "in stock" or "Find Z-Bomb". Flip it to `out` when SLAPPZ
  says so; the cover plate and the collection CTA follow. The share card does NOT follow
  on its own: it is a JPEG (`src/app/opengraph-image.jpg`) photographed from the dev-only
  `/card` artboard. With the dev server running, re-run `node scripts/build-social-card.mjs`
  and correct `opengraph-image.alt.txt`, or links will keep unfurling as COMING SOON.
- **`src/data/record.ts` is sourced line by line.** Every "Between runs" entry carries the
  Instagram shortcode it was read from. No source, no entry. Months not days, no people, and
  a shop is named only if it is already a verified retailer.
- **The cover has a real ZIP box, and phones get a pinned FIND bar.** An audit found the
  locator 5.2 phone screens down behind a 120×20 text link. The ZIP box is a plain GET form
  (`/?q=…#locator`, resolved server-side, works without JS). `FindBar` hides over the cover,
  the locator and the footer. Do not remove either without replacing the route they provide.
- **Motion is CSS, and it is built from the real renders.** The cover's tubes landing on the
  search bar, the coverflow in `Collection`, the filmstrip and the scroll reveals ship no
  animation library. A generated "3D pack video" is not an option: a generator redraws the
  logo and label on every frame (§ NEVER). Every animated rule sits under
  `prefers-reduced-motion`, and the reveals also sit under
  `@supports (animation-timeline: view())` so nothing is ever hidden waiting on a feature the
  Instagram browser may not have.
- **One pinned bar at a time, and none while typing.** SLAPPZ reported the phone bar
  "detaches and comes to the middle of the page" (2026-12-31). A bottom-pinned bar leaves
  the bottom when a keyboard opens or an iPhone zooms the page, and an iPhone zooms on any
  field under 16px. So: every public field is 16px, both bars hide while a field has focus
  (`useFieldFocus`), both stay off the request form and the footer, a hidden bar is
  `invisible` as well as slid away, and `FindBar` stands down while the locator's
  `StickyCta` is up with directions (`lib/pinnedBar`). It was not reproduced on a real
  phone — if it is reported again, get the phone and the app it was opened in first.
- **The cover is one lockup: the four tubes stand on the ZIP bar.** Rebuilt 2026-12-30 after
  SLAPPZ rejected the version before it. Three things they said no to, so they do not come
  back by accident: tubes **spinning** in a ring (`PackOrbit`, deleted), tubes placed at the
  **top** of the hero, and the backdrop **following the mouse** (`HeroParallax`, deleted).
  What they asked for instead: the tubes **arrive with motion** and then hold still. The
  headline is the public name, THE 2027 COLLECTION; "Run 02" is the folio, not the title.
- **The tube height on the cover is a `calc()` of the viewport, on purpose.** It is whatever
  is left after the fixed furniture, so the ZIP bar stays above the fold. Checked at 390x844,
  390x664, 1440x900 and 1366x657. Change it and re-check all four. On a phone that furniture
  includes the picture band (`--band`, 43vw) and the site header above the cover, and no
  longer the masthead: the folio rides in the band on its own plate.
- **The pointer is a pre-roll trailing smoke, because SLAPPZ asked for it** (`SmokeCursor`).
  It is the one sanctioned exception to § BRAND RULE's ban on smoke: a pointer, not a
  backdrop, mouse-only, off under reduced motion, off in `/admin`. It is also the nearest
  thing on the site to depicting consumption, which New York's cannabis advertising rules
  restrict — SLAPPZ should have it checked before launch. `ENABLED` in that file turns it off.
  The artwork is `ui/cursor-preroll.svg`, served as two PNGs built by
  `scripts/build-cursor.mjs`. It was redrawn on 2026-12-31 because SLAPPZ asked for it to
  look more real: a cone, widest at the lit end, ash and cherry, flower showing through the
  paper. It still carries no SLAPPZ mark, and it stays 32px — a larger cursor drops back to
  the arrow at the edge of the window.
- **Buttons press.** `block-shadow` + `block-press` + `block-lift` give a control rest, hover
  and pressed states along the wordmark's extrude diagonal; `arrow-step` moves its arrow. The
  flavor picker is a segmented control. Use these rather than inventing a new button.

---

## FIELDS — everything below the cover (2026-12-31)

SLAPPZ said the rest of the site still looked the same after the cover was rebuilt, and asked
for a complete revamp. Every section and every inner page used to be one thing: black ground,
acid eyebrow, white heading, a grid of bordered boxes. They are now **fields** — one flat
colour off the Run 02 pack per section — and the pieces inside read their colours from the
field. `FIELDS` in `src/app/globals.css` is the whole system.

- **Five tones:** `tone-ink`, `tone-pulp`, `tone-violet`, `tone-lemon`, `tone-acid`. A tone
  sets custom properties (`--fg`, `--fg-soft`, `--rule`, `--btn-*`, `--ring`…) and nothing
  else. Inside one, use `plate`, `btn` / `btn-ghost`, `soft`, `rule-t`, `extrude` — never a
  hard-coded `text-paper` or `text-acid`, which is only right on black.
- **Acid is where you type a ZIP.** The locator's search and NAME THE AREA are the two acid
  fields on the homepage, and that is deliberate. Do not hand acid to a third section.
- **A tone can nest.** The request form is a `tone-ink` ticket on the acid field; the shop
  cards are `tone-pulp` / `tone-lemon` on black. That is why the focus ring is a custom
  property and not a selector per tone.
- **`extrude` is the wordmark's extrude on a word of type.** One word per heading, at most.
- **Lists are lists.** Markets, the ways SLAPPZ grows, wholesale steps and the locations
  directory are full-width ruled rows, not card grids. Numerals appear only on the wholesale
  steps, because that is the only real sequence.
- **Photographs are prints** (`Print`): white border, tape, caption on the border. No scrim
  is painted over SLAPPZ's photography any more. § PHOTOGRAPHY still governs every caption.
- **The trade pillars are shelf talkers** (`Talkers`) — pass `tones` so no card matches the
  field it stands on.
- **The site ticker (`Marquee`) was left alone on purpose.** It sits above the cover, so its
  height is part of the cover's fold budget (see the tube-height bullet above).
- **Search results are a field and a list.** The nearest shop is the one lemon field in the
  results (`NearestCard`); the rest are ruled rows that lead with the distance, because that
  is what the list is sorted by (`RetailerCard`). The picked row swaps its tone to lemon.
  "Not there yet" is a pulp card with a black ticket, the same construction as NAME THE AREA.
- **`.btn` outranks Tailwind utilities.** The field classes are unlayered on purpose, so
  `btn sm:hidden` or `btn sm:min-h-16` silently does nothing. Write the override with the
  important modifier: `sm:hidden!`.
- **While `release` is `coming-soon`, `/products` says so too.** Each Run 02 row carries a
  COMING SOON plate and links to "shops that carry SLAPPZ", not "find this".

Dribbble was the reference SLAPPZ pointed at. What was taken is pattern, not artwork: flat
colour blocking, oversized condensed type, hard-offset buttons, tilted cards, tape. Nothing
was copied from a shot.

**Headless full-page screenshots lie about this design.** A `captureBeyondViewport` capture
of a tall page paints some words inside display headings at a fraction of their size while their computed
size is correct. Check a suspect heading in a real window before "fixing" it.

---

## LETTERING — type is fitted to its box (2026-12-31)

SLAPPZ reported lettering running outside its boxes and over other lettering. An audit of
every page at nineteen widths found it was one fault, many times: display type was sized as
a share of the WINDOW (`clamp(min, Nvw, max)`), most of it sits in a column narrower than
the window, and a lot of it is data. DYNASTY COMMODITIES and CANNAFAMILY ran off a phone,
WESTCHESTER ran under its own neighbourhoods, CHAMPAGNE KUSH made `/products` scroll
sideways on a laptop, and the locator's SLAPPZ ran into the search box from 1024 to 1366.

- **`.fit` caps a heading at the size where its longest word fills its box.**
  `src/lib/fit.ts` knows how wide the words are; `FIT` in `globals.css` does the sizing.
  The design's size goes in `[--fit-size:clamp(...)]` — never `text-[...]`, which `.fit`
  outranks — and the box can only make it smaller, so a heading that fits is untouched.
- **Anything that prints a name out of the data gets it**: a shop, a borough, a strain.
  So does a hand-written heading that sits in a column. `Section` and `PageHero` do it for
  their own titles.
- **`.fit-box` goes on a plain block wrapper of its own.** A measured box cannot take its
  width from what it measures, so as a content-sized flex item it collapses to nothing.
  That is why the market headings on `/where-to-buy-slappz` are a grid and no longer a
  wrapping flex row.
- **The letter widths in `fit.ts` belong to the `display` utility as it is now** — Archivo
  800, `wdth` 92, -0.02em. Change any of those and measure them again.
- **`node scripts/audit-lettering.mjs` is the check.** Dev server running; it opens every
  page, every store page and a search from every shop's ZIP, plus the age gate and the open
  phone menu, and exits 1 if type leaves its box or sits on other type. Run it after adding
  a retailer or touching a heading size. `--quick` for a few widths, `--pages=/about` for
  one page. It does not look at the pinned bars or inside the map.
- **The dev server can serve the wrong typeface without saying so.** If it cannot reach
  Google Fonts when it starts, it sets everything in an Arial stand-in and mentions it only
  in its own log. That is how this site was previewed for most of 2026-12-31, and how a
  share card set in Arial got as far as being shown. The live site was never affected — a
  production build fails outright instead. Both the audit and `build-social-card.mjs` now
  refuse to run until the real Archivo is on the page; the cure is to restart the dev
  server. If a local screenshot's headings look like Helvetica, this is why.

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
