# Estimator result object (v1)

The contract between the per-unit estimator engine (phase 1, this PR) and the estimator UI (phase 2, owned by
UI/UX). The engine is `estimate(input)` in `lib/estimator/engine.ts`; the UI calls it through
`/api/estimate` (the engine and its ZIP table are server-only, about 420 KB of JSON, so do not import them
into a client component).

Jobs in v1: `roofing`, `painting` (interior), `flooring`.

Rules the UI must keep:

- Show `labels.disclaimer` ("AI-assisted planning estimate, not a quote.") under every price.
- Show `labels.basisLine` with the result; it names the data level (metro, state or national) and the wage year.
- Show `labels.priceDate` and link `sources[].url` in the "How we got this" panel.
- Only offer options from the catalog (`GET /api/estimate?job=<job>&catalog=1`). Options without a sourced price are
  not in it; `hidden[]` says why each one is missing. Do not add options or prices in the UI.
- Use `searchPhrase` (the full search phrase, e.g. "roof replacement cost") in headings and copy.
- The Budget / Mid-range / Premium tiers are gone: the material choice (`option`) replaces them.

## Endpoints

| Call | Returns |
| --- | --- |
| `GET /api/estimate?job=roofing&size=1675&option=asphalt-architectural&tearOff=one-layer&decking=none&zip=49503` | `EstimateResult` |
| `GET /api/estimate?job=flooring&size=300&option=lvp&removal=carpet&subfloor=none&state=TX` | `EstimateResult` |
| `GET /api/estimate?job=painting&mode=rooms&rooms=bedroom:2,living-room:1&highCeilings=0&city=St.%20Louis,%20MO` | `EstimateResult` |
| `GET /api/estimate?job=painting&mode=room-size&roomSizes=144,192&scope=walls&zip=10001` | `EstimateResult` |
| `POST /api/estimate` with a JSON `EstimateInput` body | `EstimateResult` |
| `GET /api/estimate?job=roofing&catalog=1` | `JobCatalog`: size unit, min/max/default, options with published $/unit and `localAdjustment`, detail fields with choices and default, painting room types, hidden options with reasons, sources |
| `GET /api/estimate?cities=plano,%20tx` | `{ cities: [{ city, state, label, cbsaCode }] }` for the "No ZIP? Enter a city" typeahead (OMB principal cities) |
| `GET /api/estimate?states=1` | `{ states: [{ abbr, name }] }` (50 states + DC) |

Bad input answers `400 { "error": "size must be between 100 and 10,000.", "field": "size" }`. Responses carry
`X-Robots-Tag: noindex` and `Cache-Control: public, max-age=300`; robots.txt disallows `/api/estimate`.

## Input (`EstimateInput`, `lib/estimator/types.ts`)

| Job | Field | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| all | `job` | `"roofing" \| "painting" \| "flooring"` | required | |
| all | `location` | `{ zip?: string; city?: string; state?: string }` | none | ZIP first, then city ("City, ST"), then state. ZIP is a string (leading zeros); ZIP+4 is trimmed. |
| roofing | `size` | number | required (catalog default 1,675) | Roof surface sq ft, 100-10,000. 1,675 is HomeGuide's roof size for a 1,500 sq ft single-story house. |
| roofing | `option` | string | `"asphalt-architectural"` | Material id from the catalog (16 options). |
| roofing | `tearOff` | `"none" \| "one-layer"` | `"one-layer"` | |
| roofing | `decking` | `"none" \| "replace"` | `"none"` | |
| flooring | `size` | number | required (catalog default 300) | Floor sq ft, 20-10,000. |
| flooring | `option` | string | `"lvp"` | Material id (14 options). |
| flooring | `removal` | `"none" \| "carpet" \| "tile"` | `"none"` | |
| flooring | `subfloor` | `"none" \| "replace"` | `"none"` | |
| painting | `mode` | `"rooms" \| "room-size"` | required | |
| painting (rooms) | `rooms` | `{ [roomType]: count }` | `{ bedroom: 2, "living-room": 1 }` | Room types: bathroom, primary-bathroom, kitchen, bedroom, primary-bedroom, living-room, dining-hallway, basement-open. 1-40 rooms. |
| painting (room-size) | `roomSizes` | number[] | required | Floor sq ft per room, 100-400 each (the published room sizes). |
| painting (room-size) | `scope` | `"walls" \| "walls-trim-ceiling"` | `"walls-trim-ceiling"` | "Walls + ceiling" alone is not published, so it is not offered. |
| painting | `highCeilings` | boolean | false | Ceilings over 10 ft: +10% (low) to +50% (high), as published. |

Size helpers for "Not sure of my size?" (in `lib/estimator/jobs.ts`, pure functions, safe to copy into the client):
`roofSizeFromHouseSize(houseSqFt)` (HomeGuide table, single story, 6:12 pitch, 1,000-4,000 sq ft, else null) and
`roofSizeFromFootprint(footprintSqFt, risePer12)` (exact slope geometry).

## Result (`EstimateResult`)

| Field | Type | Meaning |
| --- | --- | --- |
| `version` | `1` | Bumped on a breaking change. |
| `job`, `jobLabel` | string | Job id and display name. |
| `searchPhrase` | string | Full search phrase for headings ("roof replacement cost", "interior painting cost", "flooring installation cost"). |
| `pagePath` | string | The existing cost page this job belongs on (`/roofing-cost`, `/interior-painting-cost`, `/flooring-cost`). |
| `size` | `{ value, unit, unitLabel, display }` | e.g. `1675`, `"sq_ft_roof"`, `"sq ft of roof"`, `"1,675 sq ft of roof"`. Painting: rooms. |
| `option` | `{ id, label } \| null` | Material chosen (null for painting). |
| `choices[]` | `{ id, label, value, valueLabel, isDefault }` | Every input that shaped the result, flagged when a default was used ("Assumes: ..."). |
| `currency` | `"USD"` | |
| `low`, `high` | number | Installed estimate (materials + labor), rounded to $10. |
| `perUnit` | `{ low, high, unit, unitLabel }` | $ per sq ft of roof / floor, or per room; 2 decimals. |
| `split` | `{ materials, labor, installedNoSplit }` (each `{ low, high }`) | Materials at national prices; labor (BLS-adjusted when a location applies); published installed figures with no split. |
| `lineItems[]` | see below | One row per priced piece. Sum of rows = total (before rounding). |
| `basis.level` | `"metro" \| "state" \| "national"` | Coarsest level used across adjusted labor rows. |
| `basis.reason` | `"local-labor" \| "no-location" \| "location-not-found" \| "no-labor-split" \| "no-wage-data"` | Why that level. `no-labor-split`: the source publishes no labor share for the chosen option, so a ZIP cannot change it (catalog `localAdjustment: false`). |
| `basis.trades[]` | `{ trade, soc, title, level, factor, areaWage, nationalWage, areaName, fallbackReason? }` | BLS OEWS wage behind each factor (H_MEDIAN, USD/hour). |
| `basis.wageReference` | string | `"May 2025"`. |
| `location` | `{ status, zip, state, cbsa, label, note? }` | `status`: `zip \| city \| state \| none \| not_found`; `cbsa`: `{ code, title, type: "metro" \| "micro" }` or null. |
| `assumptions[]` | string[] | Plain-language defaults and method notes, starting with "Assumes: ...". |
| `notes[]` | string[] | Other things to show (e.g. painters' minimum fee, ZIP not found). |
| `labels.disclaimer` | string | Always "AI-assisted planning estimate, not a quote." |
| `labels.basisLine` | string | Spec 3.6 sentence for the level used. |
| `labels.priceDate` | string | "Per-unit ranges read December 13, 2026 (HomeGuide). Wages: BLS OEWS May 2025." |
| `sources[]` | `{ id, publisher, title, url, retrieved, quotes[] }` | Pages behind this result and the exact figures used. |
| `pricesAsOf` | ISO date | Newest source read. |

`lineItems[]`:

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | string | `materials`, `labor`, `installed`, `tear-off`, `decking`, `removal`, `subfloor` |
| `label` | string | Display label. |
| `kind` | `"materials" \| "labor" \| "installed"` | `installed` = published materials + labor with no split (never adjusted). |
| `low`, `high` | number | Rounded to $10. |
| `rate` | `{ low, high, unitLabel, quantity }` | Published unit rate before any local factor, and the quantity it was multiplied by. |
| `adjusted` | boolean | A BLS factor other than national was applied. |
| `basis`, `factor` | level, number | Level and factor applied to this row (national and 1 when not adjusted). |
| `trade` | string? | BLS trade key for labor rows. |
| `sourceIds` | string[] | Keys into `sources[]`. |

Basis line patterns (from spec 3.6):

- Metro: "AI-assisted local planning estimate for ZIP 49503 (Grand Rapids-Wyoming-Kentwood, MI). Labor adjusted using May 2025 BLS wages for the metro area; materials at national average prices. Not a quote."
- State: "AI-assisted planning estimate for Montana. Labor adjusted using May 2025 BLS state wages (this ZIP is not in a metro area); materials at national average prices. Not a quote." (or "(metro data not published for this trade)")
- National, no location: "AI-assisted national average planning estimate. Enter a ZIP code for local labor."
- National, option has no labor split: "AI-assisted national average planning estimate. The source publishes no labor share for this option, so local labor is not applied. Not a quote."

## Example: roofing, 1,675 sq ft, defaults, ZIP 49503

`GET /api/estimate?job=roofing&size=1675&zip=49503` (generated by the engine; tests/estimator-result-doc.test.ts keeps
this example's shape in sync with the engine):

```json
{
  "version": 1,
  "job": "roofing",
  "jobLabel": "Roofing",
  "searchPhrase": "roof replacement cost",
  "pagePath": "/roofing-cost",
  "size": {
    "value": 1675,
    "unit": "sq_ft_roof",
    "unitLabel": "sq ft of roof",
    "display": "1,675 sq ft of roof"
  },
  "option": {
    "id": "asphalt-architectural",
    "label": "Architectural asphalt shingles"
  },
  "choices": [
    {
      "id": "option",
      "label": "Material",
      "value": "asphalt-architectural",
      "valueLabel": "Architectural asphalt shingles",
      "isDefault": true
    },
    {
      "id": "tearOff",
      "label": "Remove the old roof",
      "value": "one-layer",
      "valueLabel": "Yes, one layer",
      "isDefault": true
    },
    {
      "id": "decking",
      "label": "Roof decking",
      "value": "none",
      "valueLabel": "Keep the decking",
      "isDefault": true
    }
  ],
  "currency": "USD",
  "low": 7940,
  "high": 14020,
  "perUnit": {
    "low": 4.74,
    "high": 8.37,
    "unit": "sq_ft_roof",
    "unitLabel": "sq ft of roof"
  },
  "split": {
    "materials": {
      "low": 4190,
      "high": 5030
    },
    "labor": {
      "low": 3750,
      "high": 8990
    },
    "installedNoSplit": {
      "low": 0,
      "high": 0
    }
  },
  "lineItems": [
    {
      "id": "materials",
      "label": "Architectural asphalt shingles materials",
      "kind": "materials",
      "low": 4190,
      "high": 5030,
      "rate": {
        "low": 2.5,
        "high": 3,
        "unitLabel": "sq ft of roof",
        "quantity": 1675
      },
      "adjusted": false,
      "basis": "national",
      "factor": 1,
      "sourceIds": [
        "homeguide-roof-replacement"
      ]
    },
    {
      "id": "labor",
      "label": "Installation labor",
      "kind": "labor",
      "low": 2250,
      "high": 4500,
      "rate": {
        "low": 1.5,
        "high": 3,
        "unitLabel": "sq ft of roof",
        "quantity": 1675
      },
      "adjusted": true,
      "basis": "metro",
      "factor": 0.895,
      "trade": "roofers",
      "sourceIds": [
        "homeguide-roof-replacement"
      ]
    },
    {
      "id": "tear-off",
      "label": "Tear off one layer (shingles or metal)",
      "kind": "labor",
      "low": 1500,
      "high": 4500,
      "rate": {
        "low": 1,
        "high": 3,
        "unitLabel": "sq ft of roof",
        "quantity": 1675
      },
      "adjusted": true,
      "basis": "metro",
      "factor": 0.895,
      "trade": "roofers",
      "sourceIds": [
        "homeguide-roof-replacement"
      ]
    }
  ],
  "basis": {
    "level": "metro",
    "reason": "local-labor",
    "trades": [
      {
        "trade": "roofers",
        "soc": "47-2181",
        "title": "Roofers",
        "nationalWage": 26.65,
        "level": "metro",
        "factor": 0.895,
        "areaWage": 23.86,
        "areaName": "Grand Rapids-Wyoming-Kentwood, MI"
      }
    ],
    "wageReference": "May 2025"
  },
  "location": {
    "status": "zip",
    "zip": "49503",
    "state": {
      "abbr": "MI",
      "name": "Michigan"
    },
    "cbsa": {
      "code": "24340",
      "title": "Grand Rapids-Wyoming-Kentwood, MI",
      "type": "metro"
    },
    "label": "ZIP 49503 (Grand Rapids-Wyoming-Kentwood, MI)"
  },
  "assumptions": [
    "Assumes: 1,675 sq ft of roof surface (about 16.8 roofing squares), one layer torn off, decking kept.",
    "Pitch, stories and roof complexity are not priced: the source publishes no per-sq-ft figure for them."
  ],
  "notes": [],
  "labels": {
    "disclaimer": "AI-assisted planning estimate, not a quote.",
    "basisLine": "AI-assisted local planning estimate for ZIP 49503 (Grand Rapids-Wyoming-Kentwood, MI). Labor adjusted using May 2025 BLS wages for the metro area; materials at national average prices. Not a quote.",
    "priceDate": "Per-unit ranges read December 13, 2026 (HomeGuide). Wages: BLS OEWS May 2025."
  },
  "sources": [
    {
      "id": "homeguide-roof-replacement",
      "publisher": "HomeGuide",
      "title": "How Much Does a Roof Replacement Cost? (2026)",
      "url": "https://homeguide.com/costs/roof-replacement-cost",
      "retrieved": "2026-12-13",
      "quotes": [
        "Architectural / dimensional shingle roof cost $4 – $6",
        "Roofing labor costs $1.50 to $3.00 per square foot or $150 to $300 per square on average to install shingles or flat roofs.",
        "Tearing off shingles or metal costs $1 to $3 per square foot on average."
      ]
    }
  ],
  "pricesAsOf": "2026-12-13"
}
```

Other results with the same inputs style (national unless a location applies):

- Painting, 2 bedrooms + 1 living room, ZIP 59301 (Miles City, MT: not in a metro): $1,480-$4,220, state basis.
- Roofing, standing seam metal, 1,675 sq ft, ZIP 63101: $16,750-$31,830, national (`no-labor-split`).
- Flooring, 300 sq ft LVP, no location: $1,200-$4,800 ($4-$16 per sq ft), national (`no-location`).
