# URL plan for the estimator rebuild

Source: Search Console, sc-domain:builditcost.com, Nov 29 - Dec 12, 2026 (the property's first 14 days; 82 rows,
81 paths once www.builditcost.com/ is folded into /). Committed as data/gsc-pages-with-impressions.ts;
tests/gsc-urls.test.ts keeps every one a live route.

## Changes in phases 0-1

| URL | Change |
| --- | --- |
| /api/estimate | New JSON endpoint. Not a page: noindex header and disallowed in robots.txt. |
| /locations/fresno-ca, /locations/grand-rapids-mi, /locations/green-bay-wi, /locations/los-angeles-ca, /locations/providence-ri, /locations/st-louis-mo, /locations/virginia-beach-va | Were noindex (fewer than 3 public estimates); now index, follow and listed in the sitemap because they have impressions (owner decision). The other 5 location pages with impressions (atlanta, austin, chicago, columbus, dallas) were already indexed. |

No URL is removed, renamed or redirected. No new 301s.

## Folded and retired estimators keep their pages

| Page | Impressions | Plan |
| --- | --- | --- |
| /laundry-room-cost | 28 | Stays live; retired as its own estimator, will embed flooring + painting (phase 3). |
| /home-office-cost | 9 | Same. |
| /deck-board-cost | 27 | Stays live; folds into deck as "replace boards" (phase 3; that scope needs a sourced price first). |
| /concrete-slab-cost | 60 | Stays live; folds into patio and slab (phase 3). |

## Existing redirects touching URLs with impressions

| From | To | Status |
| --- | --- | --- |
| /estimates/vanity-replacement-120-sq-ft-premium-miami-fl-v7g05 (1 impression) | /estimates/vanity-replacement-premium-miami-fl-v7g05 | 301, already live before this work (data/slug-redirects.json). Unchanged. |
| www.builditcost.com/* | builditcost.com/* | 301 live (checked Dec 13, 2026), already in place. Unchanged. |

Sitemap and IndexNow: not pinged or resubmitted from this work. The sitemap gains the 7 location URLs above on
the next deploy.
