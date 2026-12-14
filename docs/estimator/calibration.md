# Calibration: new engine vs calibration.txt (Dec 13, 2026)

Old engine = lib/estimate.ts computeEstimate at the spec's "typical" row, mid-range tier, national (calibration.txt).
New engine = lib/estimator/engine.ts, national (no location), same size. Public range = the HomeGuide figure the
new engine is built on. tests/estimator-calibration.test.ts asserts the new numbers.

| Job (row) | Old engine installed | Old per unit | New engine | New per unit | Public per-unit range |
| --- | --- | --- | --- | --- | --- |
| Roofing, 1,252 sq ft of roof (1,120 sq ft footprint, 6:12), architectural shingles, no tear-off | $7,576-$9,329 | $6.05-$7.45 per sq ft | $5,010-$7,510 | $4.00-$6.00 | HomeGuide architectural $4-$6 installed |
| Same, one layer torn off (new default) | (tear-off not priced) | - | $6,260-$11,270 | $5.00-$9.00 | HomeGuide "Total cost to replace" $400-$900 per square ($4-$9 per sq ft) incl. removal |
| Interior painting, 16x20 living room (320 sq ft floor), rooms mode | $2,776-$4,139 | labor $2.60-$4.20 per sq ft of surface | $600-$2,000 | per room | HomeGuide living room $600-$2,000 |
| Same, room-size mode, walls only | - | - | $580-$2,180 | - | HomeGuide living room "Average (320 SF) $550 - $2,100" (separate table; within 6%) |
| Same, room-size mode, walls + trim + ceiling | - | - | $1,190-$4,270 | - | HomeGuide 18'x18' (324 sq ft) $1,200-$4,300 |
| Flooring, 396 sq ft engineered wood | $6,054-$7,242 | $15.29-$18.29 per sq ft | $2,770-$7,920 | $7.00-$20.00 | HomeGuide engineered wood $7-$20 |

Reading:

- Roofing comes down from above the top of the published architectural range into it; tear-off is now priced.
- Painting labor is re-based on the published per-room averages and labor share; the old $2.60-$4.20 per sq ft
  of surface was above HomeGuide's $1-$3.
- Flooring was inside the range before but as a narrow band; the new range is the full published spread for the
  material (the old tier picked one point inside it).
- Ranges are wider than the old bands because they are the published low-high spread. Phase 2 can show the
  per-unit range next to the total, as the spec asks.

Local examples (labor only adjusted, materials national), roofing 1,675 sq ft architectural with one layer torn off:
national $8,380-$15,080; ZIP 49503 Grand Rapids $7,940-$14,020 (roofers factor 0.895); ZIP 75214 Dallas
$7,740-$13,550 (0.848).

Not recalibrated here: the old engine's tables (lib/estimate.ts LABOR, data/prices.ts). They still drive /start,
/list, the sample estimates and the homepage quick start until phase 2 replaces them on these three jobs.
