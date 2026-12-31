# SLAPPZ — ASSET MANIFEST

Living record of every brand asset the product depends on, where it came from, and whether it is
production-ready. **Update this file whenever an asset is added, replaced, or requested.**

Last updated: 2026-08-31

---

## STATUS LEGEND

| Status | Meaning |
| --- | --- |
| ✅ Production ready | Owned/licensed master file, correct format and resolution |
| 🟡 Placeholder | Deliberate stand-in built in-repo. Functional, honest, replaceable |
| 🔴 Needed | Required for launch, not yet available |
| 📎 Reference only | Public reference used for design research. **Never deployed.** |

---

## 1. LOGOS — `/public/brand/slappz/logos/`

| Asset | Type | Source | Usage | Approx. dimensions | Production ready | Master needed |
| --- | --- | --- | --- | --- | --- | --- |
| `SlappzLogo.jpeg` | JPEG (artwork on solid black) | **Supplied by SLAPPZ** | Master, kept untouched | 1024 × 1024, 66KB | 🟢 Yes | — |
| `slappz-wordmark.png` | PNG (RGBA, transparent) | Built from the above by `scripts/build-wordmark.mjs` | **In use** — header, hero, footer, garments, admin | 892 × 436, 588KB | 🟢 Yes | Vector still wanted |
| `SlappzMark` (React component, compact `S`) | Inline SVG | Built in-repo | Map pins, favicon | 28–512px | 🟡 Placeholder | **Yes — icon SVG** |
| Cab-yellow colorway wordmark | SVG | — | Trade/B2B pages | — | 🔴 Needed | Optional |

> **The real wordmark is in use at full quality.** SLAPPZ supplied a 1024² master, which replaced an
> Instagram avatar export that was 188 × 137 with the platform's story ring baked into the edges. Two
> pieces of machinery went away with it: the elliptical mask that used to cut the ring off, and the crop
> offsets that positioned a larger source behind a smaller window. The component is now just an image.
>
> **The build is one reproducible step.** `node scripts/build-wordmark.mjs` crops the master to the mark's
> content bounds and keys out its black plate. Nothing is redrawn or re-traced — every drawn pixel passes
> through untouched, which is the rule in `CLAUDE.md` § NEVER.
>
> **Why the plate had to go.** The artwork sits on solid black. That is invisible on the black surfaces
> the brand uses everywhere else, but the hero puts the mark over a photograph, where an opaque black
> rectangle reads as a mistake. The mark now sits on any surface, dark or light.
>
> **Why a flood fill and not a threshold.** The letterforms carry a heavy black keyline. "Make all black
> transparent" would eat it and leave the green floating. The fill runs inwards from the border and only
> takes black *connected* to the outside; the artwork's purple rim seals the keyline off from the plate.
> On the supplied master the plate is 27.5% of the image while black overall is 48.7% — that gap is the
> keyline being preserved.
>
> **Why the source is a PNG and not a WebP.** Next's image optimiser silently flattens alpha when the
> source file is WebP, which put the black rectangle straight back over the hero. From a PNG it keeps the
> transparency. The browser never downloads this PNG — Next re-encodes it per size — so the file size
> costs nothing at runtime. Do not "optimise" it to a `.webp` source.
>
> **Sharpness is no longer a concern.** At 436px of source height every rendered size downscales, and
> downscaling is sharp. The old 188px source had to be upscaled, which is what made it look soft.
>
> The compact `S` used on map pins is still built in-repo — the full wordmark is illegible at 28px, so a
> proper square icon remains a separate asset request.

### 🔴 Request from SLAPPZ

1. **Primary wordmark as vector** — `SVG` (outlined paths) preferred, plus `AI`/`EPS` source. The supplied
   1024² raster is enough for every current surface; vector is what makes print and large-format safe.
2. **Compact `S` mark / icon** — `SVG`, square-safe, legible at 24px (map pins, favicon, app icon).
3. Confirmation of the **exact brand hex values** (this repo's are sampled from screenshots — see
   `SLAPPZ_DIGITAL_SYSTEM.md` §3).
4. The **display typeface name/licence** used in campaign graphics.

---

## 2. PRODUCT — `/public/brand/slappz/product/`

**The range was replaced on 2026-12-29** from SLAPPZ's R9 pre-roll deck
(`/brand/source/deck/20261007_SLAPPZ_Pre-Roll_Flower_DECK_R9.pdf`, by thisnothat design
studios, dated 7 October 2026). SLAPPZ asked for the previous three SKUs to come off in the
same message.

| Asset | Source | Usage | Production ready |
| --- | --- | --- | --- |
| `slappz-z-bomb-1g.webp` | **Supplied by SLAPPZ** (R9 deck, p3 mockup) | Product card — HYBRID | 🟢 Yes, 881 × 168, alpha |
| `slappz-champagne-kush-1g.webp` | **Supplied by SLAPPZ** (R9 deck, p5 mockup) | Product card — INDICA | 🟢 Yes, 881 × 168, alpha |
| `slappz-chocolate-thai-1g.webp` | **Supplied by SLAPPZ** (R9 deck, p7 mockup) | Product card — HYBRID | 🟢 Yes, 881 × 168, alpha |
| `slappz-sour-power-1g.webp` | **Supplied by SLAPPZ** (R9 deck, p9 mockup) | Product card — SATIVA | 🟢 Yes, 881 × 168, alpha |
| `SlappzPerm.jpeg`, `Slappzbubba.jpeg`, `SlappzSour.jpeg` | **Supplied by SLAPPZ** (old strain sheets) | **Retired** with the SKUs they belonged to | ⚪ Unplaced — kept, not deleted |

### How the shots are cut

`scripts/extract-deck-pack-shot.mjs`, run once per mockup page. The deck renders each tube
vertically on a light grey plate, and two things defeat a plain colour key:

- **The tube is glass.** Above and below the label the plate shows straight through it at
  very nearly the plate's own colour, so keying on colour punches the top and bottom out.
- **The drop shadow is the same hue as the plate**, just darker, so a threshold generous
  enough to catch the glass drags the shadow in too.

So the mask is a **silhouette**, not a key: per row, find the leftmost and rightmost pixel
that is clearly TUBE — the cylinder's edges always register even where its middle is
transparent — and fill the span between. Glass becomes solid because its edges bound it;
the shadow is excluded because it never produces a row whose span looks like the tube.
Output is rotated to horizontal so the label reads left to right, matching the card layout.

> **The test is for the PRODUCT, not against the background — note the polarity.** The first
> version asked "is this pixel plate grey?" and treated everything else as product. That left
> a grey halo hugging every tube, which on the site's near-black surface read as a white
> border, and SLAPPZ called it out. The cause: the plate is not one flat colour. It carries a
> soft vignette that darkens as it approaches the subject, so the ring of plate nearest the
> tube failed the "is plate" test and was filled in opaque.
>
> Asking "is this pixel dark, or strongly coloured?" is immune to it — the cap is near black,
> the label art is saturated, and no shade of neutral grey passes either test however the
> plate is lit. The silhouette is then eroded a few pixels and the mask alone is blurred,
> because the outermost pixel of any cut edge is still part plate by anti-aliasing. Blurring
> the mask can only make edge pixels more transparent, never less, so no plate comes back.

> **On the deck being labelled CONCEPT / MOCKUP:** it is, on every pack page, so the question
> of whether the four SKUs were actually in distribution was put to SLAPPZ on 2026-12-29.
> **They confirmed the range is in shops**, so the cards send customers to the locator as
> normal. If that changes, `soldOut: true` in `src/data/products.ts` switches a card to BACK
> SOON and stops it sending anyone hunting — that is what the flag is for.

## 3. LIFESTYLE — `/public/brand/slappz/lifestyle/`

**SLAPPZ supplied 28 original photographs on 2026-09-25.** This section is no longer a
placeholder — the culture strip, the About page image and the wholesale proof strip are all
real SLAPPZ photography now.

| Asset | Source | Usage | Production ready |
| --- | --- | --- | --- |
| `slappz-midtown-night-run02-square.webp` | **Supplied by SLAPPZ, RETOUCHED** — the tube in the hand is the Run 02 render (Chocolate Thai), see note | Homepage `WE SHOW UP` tile 01 | 🟡 In use, 1100 × 1100, 73KB — retouched. Square, cut above the crowd: no person is in the frame |
| `slappz-penn-station-run02-square.webp` | **Supplied by SLAPPZ, RETOUCHED** — the tube in the hand is the Run 02 render (Z-Bomb), see note | Homepage `WE SHOW UP` tile 02 | 🟡 In use, 1100 × 1100, 166KB — retouched. Square; bystanders at the edges are still in frame, see § 9 |
| `slappz-cannafamily-cab.webp` | **Supplied by SLAPPZ** | Homepage `WE SHOW UP` tile 03 | 🟢 Yes, 1100 × 1375, 174KB |
| `slappz-waterfront-table-wide.webp` | **Supplied by SLAPPZ** | `/about`, set as a print. Caption "The table, by the water" — off the frame (it read `OUT OF QUEENS` until 2026-12-31, which the photograph does not show) | 🟢 Yes, 1100 × 880, 155KB |
| `slappz-shelf-marble.webp` | **Supplied by SLAPPZ** | `/wholesale` — `WE SET IT UP IN YOUR SHOP` | 🟢 Yes, 1100 × 1375, 172KB |
| `slappz-shelf-woodroom.webp` | **Supplied by SLAPPZ** | `/wholesale` — same strip | 🟢 Yes, 1100 × 1375, 212KB |
| `slappz-shelf-blueroom.webp` | **Supplied by SLAPPZ** | `/wholesale` — same strip | 🟢 Yes, 1100 × 1375, 176KB |
| `slappz-ssr-windshield.webp` | **Supplied by SLAPPZ**, regraded (levels, contrast, colour — no pixel invented) | Homepage, `Same name. New chapter.` Caption "The SLAPPZ SSR, under the el" — off the frame | 🟢 Yes, 1600 × 990, 120KB. Cut from y 214–720 of an 818 × 1024 original so it ends above a third-party watermark; replaced the ungraded `slappz-ssr-el.webp` on 2026-12-31 when SLAPPZ said the colours looked muted |
| `slappz-stand.webp` | **Supplied by SLAPPZ** | Homepage about block (`ThisIsSlappz`), set as a print. Caption "On the table" — off the frame; alt names no strain | 🟢 Yes, 768 × 1024, 71KB |
| `wild-handball.webp`, `wild-marina.webp`, `wild-platform.webp` | **AI-generated** | **Retired.** Superseded by the real photographs above | ⚪ Unplaced — kept, not deleted |

> **The two street tiles are retouched photographs (2026-12-31).** Both were taken with a
> Run 01 tube in the hand. SLAPPZ asked for the current pack in them. What was done, in
> `scripts/build-street-swaps.mjs`:
>
> - The real Run 02 render was set on the photo at its own proportions (5.04 : 1) and the
>   old tube's length, which makes it a little wider than the plastic tube. SLAPPZ checked
>   the size: a first attempt that let the image model size the tube came out 15–20% too
>   slim and was thrown away.
> - Higgsfield (Seedream 5.5) blended that placement into the light and the fingers.
>   Its answers are `/brand/source/generated/street-{penn-station,midtown-night}-run02-blend.webp`.
>   Only a band around the hand was sent; it contains no face.
> - The label was then laid back over the blend from the render file, so the wordmark and
>   lettering on the tube are the supplied artwork, not the model's drawing of it.
> - Only the tube and the fingertips on it went back into the original: 6.1% of the Penn
>   Station frame and 7.3% of the Midtown one. In the Midtown frame the thumb sits a little
>   higher than it did, because the new tube is wider.
>
> Masters: `/brand/source/lifestyle/retouched/`. The untouched frames are still in
> `/brand/source/lifestyle/`, and the tiles they used to make
> (`slappz-midtown-night.webp`, `slappz-penn-station.webp`) were removed from `/public`
> because they show a delisted SKU. 9 Higgsfield credits were spent, against 30 approved.
>
> **Both were then cut square (2026-12-31).** SLAPPZ asked for a man in the Midtown crowd
> to come out, and said the pictures were mostly empty space. The Midtown tile now ends
> just under the hand, above every head; the Penn Station tile lost sky and paving. The
> tube is about a fifth larger in each. The 4:5 tiles they replace were removed.
>
> These two are not evidence that a Run 02 tube was at either place, and must not be
> captioned as if they were. `release` is still `coming-soon`.

### Where the originals live

The 28 originals are in **`/brand/source/lifestyle/`**, not in `/public`. They total ~17MB
and nothing references them, so serving them would ship 17MB of dead weight to every deploy.
`/brand` is documentation and is not served.

`scripts/prepare-lifestyle-photos.mjs` is the whole pipeline: it reads from
`/brand/source/lifestyle`, writes to `/public/brand/slappz/lifestyle`, and its `PICKS` array
records which original became which tile. **Re-run it rather than hand-editing an output**,
and add to `PICKS` rather than dropping a loose file into `/public`.

### The three rules these tiles follow

1. **Captions come off the frame.** A caption may only state what is legible in the
   photograph — a storefront sign, a subway entrance that names itself, a strain printed on
   the tube. Nothing is inferred about where or when a photo was taken. The About page's
   `OUT OF QUEENS` is the one caption that is about the BRAND rather than the frame, and it
   is SLAPPZ's documented home base, not a geotag.
2. **No retailer is named off a shelf shot.** The wholesale tiles show SLAPPZ set up inside
   licensed dispensaries, but the captions describe the setup, never the shop. Naming a
   retailer beside a photo would read as a claim about that retailer's current stock, which
   this site does not make (CLAUDE.md § RETAILER RULES). `slappz-cannafamily-cab.webp` is the
   exception and only because the storefront sign is legible *in the frame* — and
   Cannafamily is already a verified retailer in `src/data/retailers.ts`.
3. **People are not the subject.** The supplied set includes frames where staff, customers
   and members of the public are clearly identifiable. None of those were placed. The one
   crowd shot in use is cropped to its top 86% specifically to drop faces out of the frame.
   If SLAPPZ has permission from the people in the other shots, they can go in — that is
   SLAPPZ's call to make, not this repo's.

### Not used

The supplied set also contains promotional graphics rather than photographs (a rolling-tray
promo carrying IGNYTE branding, an illustrated yellow SSR, a logo-over-boat composite) and
two clean logo lockups. The graphics are busy and carry other parties' marks, so they are not
placed. The logo lockups are superseded by `/public/brand/slappz/logos/` — see § 1.

## 4. CAMPAIGN — `/public/brand/slappz/campaign/`

| Asset | Source | Usage | Production ready |
| --- | --- | --- | --- |
| `hero-ssr-low-night.webp` / `-tall` | **AI-generated** (Higgsfield, GPT Image 2.5) | Homepage hero, NIGHT + age-gate backdrop | 🟡 In use on `run-02` — generated, see note |
| `hero-ssr-low-golden.webp` / `-tall` | **AI-generated** (Higgsfield, Seedream 5.5 relight of the night frame) | Homepage hero, GOLDEN HOUR | 🟡 In use on `run-02` — generated |
| `hero-ssr-low-day.webp` / `-tall` | **AI-generated** (Higgsfield, Seedream 5.5 relight of the night frame) | Homepage hero, DAY | 🟡 In use on `run-02` — generated |
| `hero-ssr-low-loop.mp4` | **AI-generated** (Higgsfield, Seedance 2.6) | Hero ambient loop, desktop + night only | 🟡 In use on `run-02` — 15s, 438KB, see note |
| `hero-ssr-low-{night,golden,day}-phone.webp` | **Derived** from the wide frames above, no new generation | Run 02 cover below 1024px | 🟡 In use on `run-02` — see note |
| `hero-ssr-el-{night,golden,day}.webp` / `-tall` / `hero-ssr-loop.mp4` | **AI-generated** (Higgsfield, GPT Image 2.5 / Seedance 2.6) | **The hero on `main` and in production.** Superseded on `run-02` by the low-angle set above | 🟡 Live on `main` — keep; it is the revert target |
| `hero-queens-night.webp` | **AI-generated** (Recraft V4.1) | **Retired.** Superseded by the above | ⚪ Unplaced — kept, not deleted |
| `hero-loop.mp4` | **AI-generated** (Seedance 2.0) | **Retired.** Was generated from `hero-queens-night` | ⚪ Unplaced — kept, not deleted |
| `hero-el-train-{night,golden,day}.webp` / `-tall` / `-loop.mp4` | **AI-generated** (Higgsfield, Seedream 5.5 stills / Seedance 2.6 loops) | **Reverted 2026-12-30.** Were the hero for part of one day — a graffitied subway train crossing the el, no SSR — before SLAPPZ asked for the live hero back | ⚪ Unplaced — kept, not deleted |
| `ssr-skyline.jpg` | **Supplied by SLAPPZ** (cropped from the lifestyle set) | **Reverted 2026-12-30.** Was the art on the social share card for part of one day | ⚪ Unplaced — kept, not deleted |
| Blacklight shark/jellyfish artwork | 📎 IG reference | Reference only | 📎 Reference only |
| Yellow-cab B2B graphic | 📎 IG reference | Future `/retailers` trade page | 🔴 Needed |
| 2-year anniversary graphic | 📎 IG reference | Reference only | 📎 Reference only |

> **The `hero-ssr-low-*` set (2026-12-30) is the same subject from a new camera.** SLAPPZ
> asked for the Run 02 cover to be recreated with a brand-new scene. What they have twice
> chosen is the truck under the elevated line with a train passing, so that did not change;
> the camera did. It is now about knee height on wet asphalt, front three-quarter on the
> yellow SSR, with the el running from the upper right corner down to a vanishing point at
> the far left and the train on top of it, tail lights toward camera.
>
> - **Night wide**: job `a10c6090-c748-4dcb-b2c6-5ed02cea4a19` (GPT Image 2.5, 16:9, 2K,
>   quality high), referenced from the night tall so both cuts are one street.
>   Master `/brand/source/generated/hero-ssr-low-night-wide.webp` (2688 × 1520).
> - **Night tall**: job `a25fa4f1-ab75-44ec-9db9-93152732df43` (2:3). Master
>   `hero-ssr-low-night-tallsrc.webp`.
> - **Golden / day**: relights of those two frames, not new compositions, so only the light
>   changes between phases (jobs `8271acdd`, `a2fc5f84` wide; `7f8eb8a0`, `b1dee000` tall).
> - **Loop**: job `f1b0d8c2-a504-45c7-9a03-dcc274aa87c1` (Seedance 2.6, 5s, 720p, silent),
>   started on the night wide. The train pulls away down the line and the clip ends on empty
>   track, so the served file is that clip slowed to 20fps and closed with
>   `sh scripts/loopify.sh <slowed> <out> 1.0 20`. Master `hero-ssr-low-loop-src.mp4`.
> - **Loop, as served (2026-12-31)**: `node scripts/build-hero-loop.mjs <master> <out> 3` —
>   15.15s, 438KB. Same clip, no new generation: the closed loop is played three times and
>   the line is covered with an empty track on the second and third pass, so one train
>   passes and the street is quiet for ten seconds. The empty track is the per-pixel
>   average of the darkest quarter of the clip's own frames.
> - **Phone cut (2026-12-31)**: `node scripts/build-hero-phone-cut.mjs` — 1000 × 2300, the
>   wide frame across the top and its own bottom rows stretched down and faded to black
>   beneath it. Not a new picture; nothing in it that is not in the wide frame. The `-tall`
>   frames are no longer on the Run 02 cover and are kept for the plain locator hero.
>
> **Why the wide frame was generated twice.** The first attempt (job `79350d77`, not shipped)
> put the camera under the el looking along it. It was a good picture and wrong for the
> slot: the train ended up in the upper LEFT, which is exactly where the scrim has to be
> black for the headline, so on the real page the train — the thing the loop exists to
> show — was invisible. The shipped frame puts the train upper RIGHT, above the truck, where
> the scrim is at its lightest. Judge a hero frame on the page, under the scrim, not in a
> viewer.
>
> **Checked on every frame before placing:** roof closed (solid roof panel, full windshield
> frame, windows up), no lettering, no plate, no livery, no people, no other vehicles, no
> open water. The only mark on the truck is the maker's own grille badge.
>
> Everything below this point describes the `hero-ssr-el-*` set those frames replaced.

> **`hero-ssr-el-night.webp` is generated imagery, not a photograph of anywhere real.** An
> outer-borough street under an elevated line at night: wet asphalt throwing acid-green and
> violet reflections, a train crossing the top with motion blur, and **SLAPPZ's yellow
> Chevrolet SSR** parked at the kerb, three-quarter rear. Generated on Higgsfield (GPT Image
> 2.5, 16:9, quality high, 2K) on 2026-09-25, job
> `cf2c9774-ac80-4181-947f-7f0113adec80`, prompted from SLAPPZ's own SSR graphic as the
> vehicle reference. Master of record: `/brand/source/generated/hero-ssr-el-night.webp`
> (2688 × 1520). Served copy optimised to 2400px via `scripts/optimize-brand-image.mjs`.
>
> **The phone gets its own portrait frame, and it has to.** The hero box runs from 0.62 on a
> phone to 3.9 on a wide monitor. Cover-cropping a landscape frame into a portrait box can
> only ever slide it SIDEWAYS — once the height fits, the vertical framing is fixed — so on a
> phone the truck sat stranded behind the search box and no `object-position` could lift it
> out. `hero-ssr-el-night-tall.webp` is a separate 2:3 generation (job
> `faffb163-b2bd-4cba-91ca-8a010179630c`), cut so the truck lands in the empty space beside
> the wordmark. That placement is measured, not eyeballed: truck at x 165–326 in a 390px
> viewport, where the wordmark ends at x 167. **If either the crop or the hero's type sizes
> change, re-measure** — the whole point of this asset is where the truck sits relative to
> the mark.
>
> Served through a plain `<picture>` rather than two `next/image` elements, because two
> `<Image>`s toggled with `hidden`/`block` both download and this is the LCP element.

> **The SSR carries no SLAPPZ livery, and that is deliberate.** SLAPPZ's own SSR graphic has
> the wordmark across it; a generated vehicle wearing the real logo would be a fabricated
> SLAPPZ asset, which § NEVER forbids. The truck is recognisably theirs from the model and
> the colour without the site inventing branding for it.
>
> An earlier cab version of the same scene (job `97e12101-5392-463c-b444-e08f01441937`,
> master kept at `/brand/source/generated/hero-el-night.webp`) was live briefly before SLAPPZ
> asked for the SSR instead.
>
> **It clears the bar generated imagery has to clear here** (CLAUDE.md § NEVER): no text, no
> lettering, no logo, no packaging, no real retailer and no identifiable person — so it makes
> no claim on SLAPPZ's behalf. The prompt asked for a cab and an elevated line because the
> locator's subject *is* the city you are searching, and because the palette echoes SLAPPZ's
> own campaign graphics.
>
> **The left third of the frame is pure black in the source.** That is what lets the hero
> scrim be so much lighter than its predecessors: the headline sits on darkness the image
> itself provides rather than on a gradient painted over the top. If this asset is ever
> swapped, check that replacement before assuming the scrim still works.

> **A real photograph was tried in this slot first and rejected.** A cab's rear windshield
> carrying SLAPPZ's drip lettering, shot under an elevated line — real, on-brand, and wrong
> for a hero: it is a close-up, so at the hero's widest aspect it filled the frame with a
> giant wordmark that collided with the real logo the h1 renders over it. SLAPPZ asked for it
> to come off. The original is still
> `/brand/source/lifestyle/WhatsApp Image 2026-09-25 at 6.45.46 PM.jpeg` and the crop that
> was used is recorded in this file's history, so it is reproducible if wanted. It is a good
> photograph in a smaller slot — just not this one.

## 5. TEXTURES — `/public/brand/slappz/textures/`

| Asset | Source | Usage | Production ready |
| --- | --- | --- | --- |
| `grain.svg` | Built in-repo (SVG turbulence filter) | Subtle noise over black grounds | ✅ Production ready |
| Halftone / print texture | — | Optional | 🔴 Needed |

---

## 6. ICONS — `/public/brand/slappz/icons/`

| Asset | Source | Usage | Production ready |
| --- | --- | --- | --- |
| `favicon` / app icons | Built in-repo from `SlappzMark` | Browser tab, PWA | 🟡 Placeholder |
| UI icons (pin, directions, phone, cart, arrow) | Built in-repo, inline SVG | Buttons, cards | ✅ Production ready |
| `ui/cursor-preroll.svg` → `cursor-preroll.png`, `-2x.png` | Drawn in-repo; **not SLAPPZ artwork**, carries no mark. PNGs built by `scripts/build-cursor.mjs` | The mouse pointer (`SmokeCursor`) | 🟡 In use on `run-02` — depicts a lit pre-roll; SLAPPZ to have it checked against NY advertising rules |

No icon library is installed — icons are ~12 inline SVG paths, which is far cheaper than a dependency and
keeps the stroke weight matched to the brand's hard-edged language.

---

## 7. SOCIAL REFERENCE — `/public/brand/slappz/social-reference/`

📎 **Reference only. Nothing in this section is deployed or hotlinked.**

Public posts reviewed for the visual system (Instagram `@slappz_hq`):

| Reference | What it established |
| --- | --- |
| Profile avatar | Primary logo construction: acid fill, black keyline, violet extrude, `HQ` lockup |
| "WE'RE OUTSIDE TOMORROW — IGNYTE 2nd Anniversary" | Tagline `THE BRAND THAT SLAPPZ`; event/pop-up model; IGNYTE partnership |
| "ATTENTION DISPENSARY OWNERS, BUYERS & BUDTENDERS" (yellow cab) | Trade voice, four brand pillars, cab-yellow colorway, phone 718-708-8430 |
| Blacklight shark + jellyfish "BUBBA KUSH PREROLL" | The airbrush/blacklight illustration motif; violet+acid+magenta palette; strain name |
| "SLAPPZ HQ FIRST POP UP AT WEEDSIDE" | Weedside retail relationship; Woodside NY |
| Caricature post ([`/p/Daq9XbqOkYX/`](https://www.instagram.com/p/Daq9XbqOkYX/)) | Voice sample; hashtags; Queens geotag; Terp Bros engagement |
| Anniversary pillars graphic | `BUILT ON COMMUNITY · TRUSTED SINCE DAY 1 · LOYAL CUSTOMERS · LEGACY TO LEGAL` |
| Merch posts (hoodie, tank, bucket hat) | Airbrush graphic language on apparel |

**Access note:** the `@slappz_hq` profile is age-restricted and requires a logged-in session. Research was
conducted through an authorised, already-signed-in browser session; no access control was bypassed and no
private content was accessed. Because Instagram CDN URLs are signed and expiring, **no image URLs are recorded
or referenced here** — only what each post established. Originals must come from SLAPPZ directly.

---

## 8. RETAILER DATA PROVENANCE

Not brand assets, but held to the same evidence standard. Live in `src/data/retailers.ts`.

**25 licensed stores across 6 New York markets** — Queens (12), Brooklyn (5), Manhattan (3),
Westchester (2), Western New York (2), Capital Region (1).

### How this list was built

1. **SLAPPZ HQ supplied the store list.** For its own distribution, the brand is the authoritative
   source — this is the strongest verification tier in `CLAUDE.md` § RETAILER RULES.
2. **Every store was cross-checked against the NYS OCM licence registry**
   ([`jskf-tt3q`](https://data.ny.gov/resource/jskf-tt3q.json) on data.ny.gov) to confirm the licensed
   street address and licence number — rather than trusting a search result or a menu aggregator.
3. **Every NYC coordinate comes from the NYC Department of City Planning geocoder**
   ([geosearch.planninglabs.nyc](https://geosearch.planninglabs.nyc)), resolved from that licensed
   address. None are estimated.
4. **Every `website` and `menuUrl` was requested and returned 200** with the expected page before it
   was written down.

That is why each entry carries a real `licenseNumber`: it is the state's record, not ours.

> **Use the Planning geocoder for anything inside the five boroughs.** Nominatim cannot resolve
> hyphenated Queens house numbers and silently falls back to a street or neighbourhood centroid. That
> is not a rounding error — it once put Weedside a full kilometre from its own front door. Every NYC
> coordinate was re-cut on 2026-08-31; the largest correction was 1,070m, and eight more moved by
> 5–130m.

### 🟠 Open questions for SLAPPZ

These are in the app with a `notes` field recording the discrepancy. They are **not** errors to quietly
"fix" — each needs a human answer.

| Store | Question |
| --- | --- |
| **Terp Bros** | Not on the supplied list, but **retained** — Terp Bros publishes a dedicated SLAPPZ brand page, the strongest public evidence of any store here. Confirm before removing. |

### ✅ Questions closed on 2026-08-31

| Store | How it was settled |
| --- | --- |
| **Gaea's Garden** | SLAPPZ said Flushing and was right. An earlier build matched it to `Gaia Operations LLC` on Lefferts Blvd — the wrong business. Gaea's Garden holds a **microbusiness** licence (`OCM-MICR-24-000030`), which is why it never appeared in a retail-only registry query. Corrected to 134-24 Northern Blvd, Flushing. |
| **Emerald (2nd location)** | SLAPPZ said "Upper West Side", but the brand's only Manhattan store is the Upper **East** Side one at 1190 Lexington Ave — its own site and the registry agree, and no UWS Emerald exists. |
| **Kaya Bliss** | SLAPPZ said "Brooklyn Heights", but Kaya Bliss holds exactly one retail licence: 8412 3rd Ave, Bay Ridge. The Brooklyn Heights page on their site is a delivery service-area page, not a second store. |
| **Flynnstoned** | **Held out at SLAPPZ's instruction.** They run 12 licensed NY locations and it was not clear which stock SLAPPZ, so the Bay Ridge listing was removed rather than guessed at. Add back when SLAPPZ names the stores. |

### Stores with no menu link yet

`menuUrl` drives the SHOP STORE button and is only set where a real online menu was confirmed. **23 of
25 stores now have one.** The two that do not:

| Store | Why |
| --- | --- |
| **Cannafamily** | Website is live, but its menu is still marked "coming soon". |
| **Brooklyn Urban** | No public website or menu found. Some directories still call it "in buildout"; the OCM registry has it Active, so the listing stands. |

The button simply is not rendered for those two, because a dead link is worse than no button.

### Previously pending — now resolved

The earlier "pending verification" list (Quality Roots, The Emerald, Late Bloomers, Big City Flav's)
was confirmed by SLAPPZ and is now live. `Indoor NYC`, `Swan Marina`, `Flywlkr`, `Kushia`, `Handball`,
`OG Anunoby` and `Fanatics NYC` were **not** on the supplied list — they appear to be events, collabs
or merch drops rather than stockists, and remain out of the app.

> **Note on Happy Alta:** an earlier instruction excluded it. SLAPPZ has since asked for it to be
> included, so it is live at 66-33 Fresh Pond Rd, Ridgewood (OCM-RETL-24-000075). The earlier exclusion
> no longer applies. Some aggregators call it "formerly Polanco Brothers" — that is wrong. Its licensee
> is Juicy Wellness Inc.; Polanco Brothers Corp is the licensee behind **Torches NYC**. Do not merge them.

---
## 9. OPEN REQUESTS — SUMMARY FOR SLAPPZ

1. Logo master files (SVG/AI/EPS/PNG) — **blocks production launch**
2. Confirmed brand hex values and display typeface licence
3. **The authoritative stockist list** with menu URLs — the single highest-value input to this product
4. Per-retailer product availability, if it can be verified
5. Permission status for the supplied photographs that show identifiable people — only
   SLAPPZ can say whether those are cleared to publish. Until then only the brand-forward
   frames are placed. See § 3.
6. **Real campaign or event photography wide enough to carry the homepage hero.** The hero is
   generated again, which is honest but is still a stand-in. What it needs is a WIDE frame with
   empty, dark space on one side for the headline — a street, a storefront at night, a table
   shot from far enough back. Close-ups cannot do this job, as § 4 records.

> Product photography is **closed** — SLAPPZ supplied the three strain sheets on 2026-09-25
> and the cards now run on pack shots cut from them. See § 2.
>
> Lifestyle photography is **closed** — SLAPPZ supplied 28 originals on 2026-09-25. The
> culture strip, the About page and the new wholesale proof strip all run on real
> photographs; the generated stand-ins are retired. See § 3.
