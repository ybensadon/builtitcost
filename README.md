# BuildItCost

BuildItCost is a pre-construction planning site for homeowners. You sketch a room, get a material takeoff with waste and purchase quantities, price it at budget, mid-range, or premium, preview finishes, and publish an anonymous estimate page.

Materials are the focus. Labor is a separate range and is never added to the material subtotal. Prices are approximate U.S. averages, not quotes.

## Run it locally

Requires Node.js 20.9 or newer.

```bash
cp .env.example .env
npm install
npm run db:setup
npm run dev
```

Open [http://localhost:4317](http://localhost:4317).

`npm run db:setup` creates the SQLite database, generates the Prisma client, and loads sample estimates. `npm install` also runs `prisma generate`.

```bash
npm test
npm run lint
npm run build
npm run db:seed   # reload the sample estimates; pages you published are kept
```

## Workspace

- **Sketch.** Draw rooms on a one-foot grid or type length and width. Mark doors and windows. Export a PNG. “Use the sketch for areas and wall lengths” feeds the takeoff.
- **Takeoff & cost.** Net quantity, waste, quantity with waste, unit, unit price, and line total. Edit quantities, swap a material or tier, remove a line, or add one. Export CSV.
- **Preview.** Drag to orbit a simple 3D room. Finish colors are visual. “Use this floor finish in the takeoff” updates the flooring line.
- **Plan.** Permits to check, tools, step order, and a timeline.

**Publish page** saves the estimate and opens a URL such as `/estimates/kitchen-remodel-168-sq-ft-mid-range-austin-tx-b3n8q`. The page is server-rendered with its own title, description, canonical URL, JSON-LD, and an Open Graph image that includes the material total and a dimensioned sketch. Thin estimates stay reachable but are marked `noindex`.

The public page draws the floor plan and isometric preview from the saved dimensions (SVG in the HTML, not a screenshot you have to upload). The Open Graph image is generated from those same dimensions.

There is no account on the estimate itself. Do not put your name, email, or phone number in room names or custom lines. A draft of an unpublished project stays in this browser’s `localStorage`.

**Customize this estimate** copies a public page into the workspace. Publishing again creates a new page.

Hubs: `/estimates`, a guide for each project type (`/kitchen-remodel-cost` and the other seven), `/locations`, `/sitemap.xml`, and `/robots.txt` (`/workspace` is disallowed).

## Build it for me

Each public estimate has a contractor section.

- With no API key, it shows three **listing slots**. They are labeled placeholders and are not businesses.
- `GOOGLE_PLACES_API_KEY` turns on [Places API (New) Text Search](https://developers.google.com/maps/documentation/places/web-service/text-search). The query is the project trade plus the estimate’s city, state, and ZIP. Results are real Places records. If the request fails or returns nothing, the page says so and does not invent substitutes.
- If that key is unset, `CONTRACTOR_DIRECTORY_API_URL` and `CONTRACTOR_DIRECTORY_API_KEY` call your own directory:

```http
GET {CONTRACTOR_DIRECTORY_API_URL}?projectType=kitchen&zip=78704&city=Austin&state=TX
Authorization: Bearer {CONTRACTOR_DIRECTORY_API_KEY}
```

```json
{ "contractors": [{ "id": "abc", "name": "Registered business name", "trade": "Kitchen remodeling", "areaLabel": "Austin, TX", "rating": 4.6, "reviewCount": 80, "phone": "", "website": "" }] }
```

**Get quotes from local pros** stores a name, email, optional phone, and note on the `QuoteRequest` table, tied to the estimate slug. The row is not rendered on the public page and is not emailed. BuildItCost does not send the lead to a contractor by itself.

## Photo analysis

On a new estimate, the workspace accepts JPEG, PNG, or WebP photos of the space, a hand-drawn sketch, a tape measure, or an existing plan. Files are limited to 8 MB. The server resizes them and strips metadata, including GPS, before saving.

- Local development stores files in `uploads/` (gitignored).
- Set `PHOTO_STORAGE=s3` plus `S3_ENDPOINT`, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, and `S3_SECRET_ACCESS_KEY` for S3-compatible storage.

Analysis uses a vision model only when a key is set:

- `OPENAI_API_KEY` calls OpenAI (`OPENAI_VISION_MODEL`, default `gpt-4o`).
- `ANTHROPIC_API_KEY` calls Anthropic (`ANTHROPIC_VISION_MODEL`, default `claude-sonnet-4-5`).
- `AI_VISION_PROVIDER=openai` or `anthropic` picks which key to use when both are set.

The model must return JSON matching the schema in `lib/vision/schema.ts`. The review screen labels every value as an AI estimate to verify, shows a confidence level, and lets you accept or edit each one before it changes the sketch or the material list. If the model cannot scale the room, it says so and does not fill the dimensions. Include a standard door or a tape measure in the frame for a better chance at scale.

Without a key, the upload still saves and the page says **AI analysis is not configured**. A sample review is available so you can see the accept/edit flow; that sample is not based on the uploaded photo.

Public estimate pages do not show photos unless **Show these photos on the public estimate page** is checked before publishing. `/api/photos` is disallowed in `robots.txt`.

## Project types

Recipes: `lib/estimate.ts`. Prices: `data/prices.ts`. Geometry: `lib/geometry.ts`.

| Project | Size means | Takeoff, in short |
| --- | --- | --- |
| Kitchen | Room length and width | Base cabinets at about 42% of the main perimeter, wall cabinets, counters, optional island, backsplash, flooring, sink, faucet, paint |
| Bathroom | Finished room | Floor tile, wet-wall tile from the tub or shower choice, cement board, membrane, vanity and fixtures |
| Flooring | Area to cover | Field material with its own waste and box size, underlayment or mortar, transitions, baseboard |
| Painting | Room and ceiling height | Gallons from coverage (320 / 370 / 400 sq ft per gallon by tier) and coat count, after openings |
| Drywall | Room and ceiling height | 4×8 sheets with 10% waste, screws, compound, tape, corner bead, primer |
| Deck | Length, width, height above grade | Boards, joists at 16 in on center, rim, beam, posts, concrete bags, railing on three sides |
| Roofing | Footprint and pitch (rise per 12) | Simple gable: bundles, underlayment, ice-and-water, drip edge, ridge. Tear-off is not priced |
| Basement | Area to finish | Studs, plates, batts, drywall, flooring, paint, a rough device count, one door, optional egress window unit |

A shared wall is framed once and finished on both faces. Deck and roof framing are rules of thumb, not an engineered design.

Regional multipliers are in `lib/regions.ts`. A ZIP’s first digit suggests a region. High-cost metro (1.34×) is a manual choice. Labor uses the same multiplier and stays out of the material subtotal.

## How to update prices

Edit `data/prices.ts`.

- `prices.budget`, `prices.midrange`, and `prices.premium` are USD per `unit`, before the regional multiplier.
- `waste` is the extra fraction. `0.1` means 10 percent.
- `packageCoverage` is how many units are in one box, sheet, bundle, or stick. Totals round up to whole packages.
- `PRICE_AS_OF` and `PRICING_ASSUMPTIONS` are the date and the notes on the home page.

Published pages keep the numbers they were saved with. New estimates, and customized copies, use the current file. Restart the dev server after editing.

Checklists are in `data/plans.ts`. Guide copy is in `data/projects.ts`.

## Database

Local development uses SQLite:

```bash
DATABASE_URL="file:./dev.db"
NEXT_PUBLIC_SITE_URL="http://localhost:4317"
```

The file is `prisma/dev.db` and is gitignored.

### Postgres

1. Set `NEXT_PUBLIC_SITE_URL` to the public origin, with no trailing slash.
2. In `prisma/schema.prisma`, change the provider from `sqlite` to `postgresql`.
3. Point `DATABASE_URL` at Postgres.
4. Run `npx prisma db push` and `npm run db:seed`.

The same models work on both databases. Estimates are anonymous. Quote requests are the only rows with a name and email, and they are not part of the public page.

Detail pages that exist at build time are prerendered. New publishes are rendered on demand, and the `estimates` cache tag is cleared so hubs pick them up.
