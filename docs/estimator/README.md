# Per-unit estimator: data and method (phases 0-1)

Spec: estimator rebuild spec, sections 3-6 and 8 (Dec 13, 2026). Owner decisions (Dec 13, 2026): national material
prices with labor adjusted locally from BLS OEWS wages, no RSMeans; ZIP lookup from the Census ZCTA-to-county file
plus the OMB county-to-metro list; the material choice replaces the Budget / Mid-range / Premium tiers; hide any
option without a sourced price; invent nothing.

This adds the data and the engine only. The current estimator UI (/start, /list, homepage quick start) and the
old engine (lib/estimate.ts) are unchanged; phase 2 (UI/UX) embeds the new engine on /roofing-cost,
/interior-painting-cost and /flooring-cost. The result contract is [result-object.md](./result-object.md).

## Files

| File | What |
| --- | --- |
| `data/estimator/sources.ts` | Source pages (publisher, title, URL, date read). |
| `data/estimator/per-unit-ranges.ts` | Per-unit table: installed / material / labor $ per unit, unit, trade, source id and the exact quoted phrase(s); hidden options with reasons; HomeGuide's roof-size table. |
| `data/location/zip-cbsa-state.json` | 33,642 ZIPs (2020 ZCTAs) -> CBSA (metro or micro) and state. About 420 KB. |
| `data/location/city-cbsa.json` | 1,281 OMB principal cities -> CBSA and state (the "No ZIP?" city box). |
| `data/location/oews-trade-wages-2025.json` | BLS OEWS May 2025 hourly median wage for 8 install trades: national, 50 states + DC, and 390 metro areas. null = not published. |
| `scripts/gen-estimator-location-data.py` | Rebuilds the three location files from the public source files (Python standard library only). `npm run gen:location`. |
| `lib/estimator/location.ts` | ZIP / city / state lookup and the per-trade labor factor with the metro -> state -> national fallback. |
| `lib/estimator/jobs.ts` | Job metadata, limits, defaults, the option catalog, size helpers, legacy-type fold plan. |
| `lib/estimator/engine.ts` | `estimate(input)`. |
| `app/api/estimate/route.ts` | JSON API for the phase 2 UI (noindex, disallowed in robots.txt). |
| `lib/estimator/source-text.ts` | HTML -> text normalizer used to match quoted figures on source pages. |

## Sources

| Job | Source | Read |
| --- | --- | --- |
| Roofing | HomeGuide, How Much Does a Roof Replacement Cost? (2026), https://homeguide.com/costs/roof-replacement-cost | 2026-12-13 |
| Interior painting | HomeGuide, How Much Does It Cost to Paint a Room? (2026), https://homeguide.com/costs/cost-to-paint-a-room | 2026-12-13 |
| Flooring | HomeGuide, How Much Does Flooring Installation Cost? (2026), https://homeguide.com/costs/flooring-installation-cost | 2026-12-13 |
| Labor factor | BLS OEWS May 2025 (released 2026): oesm25nat.zip, oesm25st.zip, oesm25ma.zip from https://www.bls.gov/oes/special-requests/ | 2026-12-13 |
| ZIP -> county | Census 2020 ZCTA to county relationship file (tab20_zcta520_county20_natl.txt); for Connecticut also the ZCTA to county subdivision file and the CT town -> planning region crosswalk | 2026-12-13 |
| County -> CBSA, cities | OMB / Census delineation files July 2023, list1_2023.xlsx and list2_2023.xlsx | 2026-12-13 |

Angi pages named in the spec could not be re-read (HTTP 403 to our fetch), so no Angi figure is used.

Count of sourced per-unit rows: roofing 16 materials + 2 labor references + 3 tear-off rates + decking (22 rows);
painting 8 room types + 18 room-size rows + labor share + high-ceiling factor (28 rows); flooring 14 materials +
2 removal rates + subfloor (17 rows). 67 rows, every one with a quoted phrase checked against the live page.

## Method

1. **Installed per unit.** The chosen option's published installed range ($ per sq ft of roof or floor, or per
   room) times the size. Painting room sizes between two published sizes are interpolated linearly between them
   (the published sizes run 100 to 400 sq ft; outside that range the input is rejected).
2. **Materials vs labor, only from published figures.**
   - Flooring: labor = published installed minus published material cost, at each end.
   - Roofing: materials = installed minus the published labor cost ($1.50-$3.00 per sq ft for shingles and flat
     roofs; $4-$17 for tile and slate). If that leaves a negative or reversed material range (concrete tile) or no
     labor figure is published (metal, stone-coated steel, synthetic slate), the option is not split: it is priced
     at the national installed figure and the result says local labor does not apply (`basis.reason =
     "no-labor-split"`, catalog `localAdjustment: false`).
   - Painting: HomeGuide's "labor typically accounts for 70% to 85%"; the midpoint, 77.5%, splits both ends.
   - Add-ons published as labor (roof tear-off, carpet and tile removal) are labor; add-ons published as installed
     with no split (roof decking, subfloor) stay national.
3. **Local labor.** Labor x (area H_MEDIAN / national H_MEDIAN) for the install trade (roofers 47-2181; painters
   47-2141; carpet installers 47-2041; floor layers 47-2042 for vinyl, laminate, linoleum and cork; tile and stone
   setters 47-2044 for tile and marble; carpenters 47-2031 for hardwood, engineered wood and bamboo).
   The area is the ZIP's metro CBSA when BLS publishes that trade there; otherwise the state; otherwise national
   (1.00). Micropolitan and non-CBSA ZIPs go to the state. The result names the level used.
4. **Materials** stay at national prices (no regional multiplier). The old 9-region multipliers in lib/regions.ts
   are not used by the new engine.
5. **Rounding.** Line items and totals to $10; per-unit to cents.

Known limits: ZCTAs approximate ZIPs (PO-box-only ZIPs are not in the file and fall back to city / state). Three
metro CBSAs have no OEWS metro row (Eagle Pass TX, Enid OK, Hinesville GA) and use state wages. BLS suppresses
many trade cells in small metros (e.g. carpet installers are published for 38 metros and 45 states), so those
fall back to state or national.

## Refresh cadence

| Data | Cadence | How |
| --- | --- | --- |
| Per-unit ranges | Quarterly, and whenever `npm run check:sources` fails | Re-read the page, update the row, its quoted phrase and `retrieved`. |
| BLS OEWS wages | Yearly (May data, released the next spring; May 2026 data due spring 2027) | Update the OEWS URLs in the script, run `npm run gen:location`. |
| ZIP / CBSA files | When Census or OMB republish (delineations last revised July 2023) | Update URLs, run `npm run gen:location`. |

## Checks

- `npm test` runs the structure tests (every row has a source, URL, date, unit; every figure appears in its
  quoted phrase), the location, engine, calibration, API and URL-keep tests.
- `npm run check:sources` (network) fetches every source page and fails when a quoted figure is no longer on it,
  and checks the location data download URLs still answer 200.
