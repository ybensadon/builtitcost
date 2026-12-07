import type { GuideDef } from "@/data/resources/types"

const updated = "November 30, 2026"

export const planningGuides: GuideDef[] = [
  {
    slug: "plan-a-wood-fence",
    title: "How to plan a wood fence",
    description:
      "Plan a wood fence from the run, the bay spacing, and local height rules. Piece counts are the calculator; height triggers are Portland and Nashville.",
    dek: "Measure the run, pick privacy or picket, and read the city’s height line before you buy posts. The cost per foot is a separate article.",
    updated,
    projectTypes: ["fence"],
    toolSlugs: ["fence-calculator", "concrete-post-holes"],
    related: ["wood-fence-cost-per-foot", "permit-basics", "bags-vs-ready-mix"],
    sources: ["homeguide-fence", "portland-fence", "nashville-fence", "quikrete-1101"],
    faq: [
      {
        question: "How many posts are on a typical backyard?",
        answer: "At 8 foot spacing, posts equal the number of bays plus one. Eighty feet is 10 bays and 11 posts. A gate post is part of that count only if the gate sits in the run you measured.",
      },
      {
        question: "Do I need a permit for a 6 foot wood fence?",
        answer: "Not in Portland’s current handout: wood fences not over 7 feet do not need a building permit, unless the fence encloses a pool. Nashville’s page is a zoning rule, not the same trigger. Read both examples in the permit article and then your own city.",
      },
    ],
    blocks: [
      { type: "h2", text: "Start with the run, not the catalog" },
      { type: "p", text: "Stretch a tape along the line you will actually build, including the returns. The calculator turns that length into bays. Eight feet is the spacing the fence materials list uses, because an 8 foot rail covers one bay. Shorter spacing adds posts and concrete and does not change the picket math, which follows the boards, not the posts. [[homeguide-fence]]" },
      { type: "h2", text: "Privacy and picket are different shopping lists" },
      { type: "ul", items: [
        "Privacy: three rails per bay, boards touching at a 5.5 inch face, two 80 lb bags allowed per post.",
        "Picket: two rails, a 2 inch gap, one bag per post.",
        "A gate, hinges, and a latch are extra. The picket count does not include them.",
      ] },
      { type: "p", text: "HomeGuide prices a 6 foot privacy fence at $25–$50 per foot installed and a picket fence at $20–$40. Use those as a budget check after you have a piece list, not before. [[homeguide-fence]]" },
      { type: "h2", text: "Holes, then the city’s version of “how tall”" },
      { type: "p", text: "QUIKRETE’s sheet says the hole should be about three times the post diameter and about one-third the post length, with no load for 24 hours. An 8 by 24 inch hole is the allowance that rounds up to two 80 lb bags. Frost depth can ask for more than either rule. [[quikrete-1101]]" },
      { type: "p", text: "Portland measures fence height from the ground where the post enters to the top, including lattice. Wood over 7 feet, masonry over 4 feet, and every pool barrier need a permit there. Nashville limits a solid fence near the street and allows a taller side or rear fence past a setback. Those two pages are examples of disagreement, not a national code. [[portland-fence]] [[nashville-fence]]" },
      { type: "note", text: "HomeGuide lists a fence permit at $40–$150. That is a national cost note, not Portland’s fee schedule. Budget the survey ($200–$1,200 on the same page) if the line is not obvious." },
    ],
  },
  {
    slug: "plan-a-concrete-slab",
    title: "How to plan a concrete slab",
    description:
      "Plan a slab from thickness, waste, and whether the volume is still a bag job. HomeGuide’s 5–10 percent waste note and a 2 inch minimum apply.",
    dek: "Thickness decides the yards. The yards decide bags or a truck. Forms, gravel, and a permit are the lines people forget after the concrete math looks tidy.",
    updated,
    projectTypes: ["concrete", "patio", "shed"],
    toolSlugs: ["concrete-slab", "gravel-calculator"],
    related: ["concrete-slab-and-gazebo-pad", "bags-vs-ready-mix", "concrete-patio-cost"],
    sources: ["homeguide-concrete", "homeguide-concrete-patio", "homeguide-patio", "quikrete-1101"],
    faq: [
      {
        question: "What thickness should I type?",
        answer: "HomeGuide’s July 2025 patio guide calls 4 inches standard and 6 inches the section for a hot tub or outdoor kitchen. Their January 2026 price examples are 6 inch volumes. Type the thickness you will form, not the one in someone else’s table.",
      },
      {
        question: "How much gravel goes under it?",
        answer: "The slab materials list allows about 4 inches of gravel under the concrete. That is a separate cubic-yard order. Use the gravel calculator for the ton range.",
      },
    ],
    blocks: [
      { type: "p", text: "Measure the outside of the forms, not the grass you wish were square. Multiply by the thickness in feet and divide by 27. Then add waste. HomeGuide’s January 6, 2026 concrete page says 5–10 percent for spills and an uneven subgrade, and warns that running out means a cold joint. The calculator starts at 10 percent. [[homeguide-concrete]]" },
      { type: "h2", text: "A thickness check before you call a plant" },
      { type: "ul", items: [
        "4 inches: a 10×10 is 1.23 yards. A 12×12 is 1.78 yards.",
        "6 inches: a 10×10 is 1.85 yards, matching HomeGuide’s shed line.",
        "QUIKRETE Concrete Mix is specified for pours 2 inches thick or more. Do not use the bag yield for a skim coat.",
      ] },
      { type: "p", text: "The full estimate prices both 80 lb bags at 0.60 cubic feet each and a ready-mix short load, and lists the cheaper one. A short load carries the $53 per yard adder HomeGuide prints for loads under 10 yards, plus its on-site mixing fee. Small pads are cheaper in bags, and from about 2 yards up the truck is. [[quikrete-1101]] [[homeguide-concrete]]" },
      { type: "h2", text: "The morning of the pour" },
      { type: "p", text: "QUIKRETE’s sheet says to dampen the subgrade without leaving puddles, place the concrete full depth in one pass, and cut control joints 1 inch deep every 6–8 feet. Cure for 5 days in warm weather or 7 days when it is 50–70°F, and protect the slab from freezing for the first 48 hours. HomeGuide’s patio guide says you can walk at 24–48 hours and should expect about 30 days for a full cure. Those clocks measure different things. [[quikrete-1101]] [[homeguide-concrete-patio]]" },
      { type: "p", text: "Budget a permit if the pad is a patio: $50–$400 on the July 2025 patio guide, $200–$300 for most patios up to 400 square feet on the December 2025 patio guide. The two figures are both HomeGuide. [[homeguide-concrete-patio]] [[homeguide-patio]]" },
    ],
  },
  {
    slug: "plan-a-countertop-swap",
    title: "How to plan a countertop swap",
    description:
      "Plan a countertop swap from square feet and a 25 inch depth, then apply HomeGuide’s laminate, quartz, granite, and butcher-block price rows.",
    dek: "The shop needs square feet and a drawing of the sink. The price guides need you to pick a row. Keeping the boxes is a different project from keeping the stone.",
    updated,
    projectTypes: ["counters", "kitchen", "cabinets"],
    toolSlugs: ["countertop-calculator", "tile-flooring-calculator"],
    related: ["countertop-cost-by-material", "cabinet-refacing-vs-new-doors", "how-to-read-a-quote"],
    sources: ["homeguide-cabinets"],
    faq: [
      {
        question: "Can the old counters stay if I reface?",
        answer: "HomeGuide says you can keep the counters when the new boxes match the old layout, and that granite in particular is easy to crack while it is off the cabinets. If the run changes length, the stone usually cannot.",
      },
      {
        question: "What do I measure?",
        answer: "The base cabinet run, the finished depth (the estimate uses 25 inches), and any island. A 14 foot run at 25 inches is about 29 square feet before the waste you send the shop.",
      },
    ],
    blocks: [
      { type: "p", text: "A counter swap fails in the measuring, not in the showroom. Record the base run in feet, the depth in inches, every inside corner, and the sink and cooktop cutouts. The calculator turns run and depth into square feet and can add 18 square feet for an island, which is the allowance on a full estimate. A top-only materials list is on [[hub:countertop-replacement-cost]]. [[homeguide-cabinets]]" },
      { type: "h2", text: "Pick a row before you multiply" },
      { type: "p", text: "HomeGuide’s material table, installed: laminate $20–$80, butcher block $50–$150, quartz $50–$200, granite $80–$150. The same page’s average counter replacement is $1,500–$6,000 for a 100–200 square foot kitchen. A small quartz job can sit inside that total. A large one, or a $200 quartz, will not. Multiply your square feet by one row and write the row’s name on the quote. [[homeguide-cabinets]]" },
      { type: "h2", text: "What has to move with the top" },
      { type: "ul", items: [
        "The sink and faucet. HomeGuide lists a kitchen sink replacement at $380–$1,400 and a faucet at $120–$250.",
        "A tile backsplash, if the new thickness changes the gap under the wall cabinets. That page prices a backsplash at $10–$50 per square foot installed.",
        "The boxes, if you are refacing ($5,000–$13,000) or replacing them ($4,500–$15,000 stock or semi-custom) in the same visit.",
      ] },
      { type: "p", text: "Ask the fabricator who disconnects the sink and who reconnects it. A material-only square-foot price and an installed square-foot price are both on HomeGuide’s table as installed figures, so do not add a second labor percent on top of those ranges. [[homeguide-cabinets]]" },
      { type: "note", text: "The estimate keeps labor off the material subtotal on purpose. If you publish a page, the counter line is the slab or sheet. The HomeGuide ranges above are the installed comparison." },
    ],
  },
  {
    slug: "permit-basics",
    title: "Permit basics for a small project",
    description:
      "Fence, patio, deck, and drywall permits are local. Portland and Nashville do not share a fence rule, and published fee notes are only ranges.",
    dek: "A national cost site can tell you a permit often costs tens or hundreds of dollars. Only the city can tell you whether you need one. Two public handouts show how far apart that answer is.",
    updated: "December 5, 2026",
    projectTypes: ["fence", "deck", "concrete", "patio", "drywall", "addition"],
    toolSlugs: ["fence-calculator", "concrete-slab", "stair-calculator"],
    related: ["plan-a-wood-fence", "wood-fence-cost-per-foot", "basement-egress-window-cost", "plan-a-concrete-slab", "how-to-read-a-quote"],
    sources: ["portland-fence", "nashville-fence", "homeguide-fence", "homeguide-deck", "homeguide-patio", "homeguide-drywall", "homeguide-concrete-patio"],
    faq: [
      {
        question: "Does a 6 foot wood fence need a permit?",
        answer: "Portland’s handout says a wood fence not over 7 feet does not need a building permit, except pool barriers, which always do. Nashville regulates solid fences near the street starting much lower. Your city is a third document.",
      },
      {
        question: "What do the cost sites say a permit costs?",
        answer: "HomeGuide, not a building department: fence $40–$150, deck $50–$150, concrete patio $50–$400, most patios up to 400 square feet $200–$300, drywall $50–$400 when a permit applies. Those ranges disagree with each other because they are different projects.",
      },
    ],
    blocks: [
      { type: "p", text: "Permit rules are adopted city by city. This page uses two fence handouts that were read on November 30, 2026, plus the fee notes HomeGuide prints on its project pages. It is not a substitute for the counter at your building department. [[portland-fence]] [[nashville-fence]]" },
      { type: "h2", text: "A fence is the clearest example" },
      { type: "p", text: "Portland requires a building permit for a wood fence taller than 7 feet, masonry or concrete taller than 4 feet, chain link taller than 8 feet, and any fence around a pool. Height includes lattice and is measured where the post goes into the ground. Nashville’s page is zoning: a solid fence over 30 inches stays 10 feet off the right-of-way along a street, front-yard fences top out at 6 feet past that, and side or rear fences at 8 feet. One city is talking about a building permit. The other is talking about where the boards may stand. [[portland-fence]] [[nashville-fence]]" },
      { type: "h2", text: "Decks, patios, and drywall, as the cost guides describe them" },
      { type: "ul", items: [
        "Decks: HomeGuide says many states skip a permit for a floating deck under 200 square feet that is not attached to the house, and lists a permit at $50–$150 when one is required.",
        "Patios: the July 2025 concrete guide says $50–$400. The December 2025 patio guide says you need a permit in most cities, that open rural patios may not, and that the fee is $200–$300 for most patios up to 400 square feet.",
        "Drywall: HomeGuide says replacing existing drywall does not need a permit, and that new walls, a basement, or an attic finish does. When a drywall permit applies, that page says $50–$400.",
      ] },
      { type: "p", text: "Those three bullets are HomeGuide’s summaries. The “many states” deck sentence is not a statute. If the deck is attached, elevated, or over the size they name, assume you are in the fee line until the city says otherwise. [[homeguide-deck]] [[homeguide-patio]] [[homeguide-drywall]]" },
      { type: "h2", text: "What to take to the counter" },
      { type: "p", text: "Portland’s fence packet asks for a site plan with property lines, the fence drawn on the lot, and a simple structural elevation with post spacing and footing size. A published BuildItCost page is a materials list, not that drawing, but the dimensions and the post count are the numbers the elevation needs. [[portland-fence]]" },
      { type: "note", text: "HomeGuide’s fence page also lists a survey at $200–$1,200. Nashville will not accept an aerial photo in place of a survey for its fence permit. If the line is disputed, the survey comes before the posts." },
    ],
  },
  {
    slug: "how-to-read-a-quote",
    title: "How to read a contractor quote",
    description:
      "Read a contractor quote by separating materials, labor, waste, permits, and exclusions. The checkpoint ranges come from HomeGuide pages cited here.",
    dek: "A useful quote names the same scope as the estimate you already counted. If it does not, the cheaper number is often a thinner job.",
    updated: "December 5, 2026",
    projectTypes: ["kitchen", "fence", "deck", "concrete", "flooring"],
    toolSlugs: ["fence-calculator", "concrete-slab", "deck-board-calculator"],
    related: ["permit-basics", "wood-fence-cost-per-foot", "wood-vs-composite-deck", "basement-egress-window-cost"],
    sources: ["homeguide-fence", "homeguide-deck", "homeguide-concrete", "homeguide-flooring", "homeguide-paint"],
    faq: [
      {
        question: "Should the lowest bid win?",
        answer: "HomeGuide’s hiring notes, repeated across the fence, deck, and patio pages, say to compare at least three bids and to be wary of the cheapest one. The reason to be wary is scope, not superstition: a fence bid that leaves out removal ($10–$20 a foot on their fence page) is not the same bid.",
      },
      {
        question: "Where does BuildItCost fit?",
        answer: "A published estimate is the material list and a separate labor range. It is not a contract. Use it to see whether a quote counted the same boards, boxes, and yards.",
      },
    ],
    blocks: [
      { type: "h2", text: "Five lines that should be visible" },
      { type: "ul", items: [
        "Materials, with a unit: per foot, per yard, per square foot, or a lump that says what it contains.",
        "Labor, separate from materials. HomeGuide’s deck page splits pine into $14–$28 material and $11–$22 labor.",
        "Waste. Concrete guidance on their yard page is 5–10 percent. A quote that matches your net yards with nothing extra is tight.",
        "Permits and who pulls them. Fee notes differ by project; see the permit article.",
        "Exclusions: haul-away, the old fence, furniture moving, a sink reconnect.",
      ] },
      { type: "p", text: "If labor is buried, you cannot tell whether a high number is the crew or the board. HomeGuide’s wood fence page is unusually clear about this: materials $10–$30 per foot, labor $5–$20, installed $20–$50. Ask a fence bid to land in one of those buckets on purpose. [[homeguide-fence]] [[homeguide-deck]]" },
      { type: "h2", text: "Check the quantity against a count you trust" },
      { type: "p", text: "A deck quote should be close to the joist and board counts from the deck calculator once you tell it the face width. A slab quote should be close to the yards, after waste. A flooring quote should say whether underlayment ($0.50–$3.50 per square foot on the February 2026 flooring guide) is in the number. When the quantities match and the dollars do not, you are arguing about price. When the quantities do not match, you are arguing about the job. [[homeguide-flooring]] [[homeguide-concrete]]" },
      { type: "h2", text: "Minimums and small rooms" },
      { type: "p", text: "Small work hits a minimum. HomeGuide’s painting guide says many painters charge $250–$500 as a minimum, and that labor is $1–$3 per square foot. A bathroom that “should” be cheap on a per-foot basis still trips that minimum. The same pattern shows up as a short-load fee on concrete: $53 per yard under 10 yards. [[homeguide-paint]] [[homeguide-concrete]]" },
      { type: "p", text: "Get the payment schedule in the quote. The hiring sections on these HomeGuide pages repeat the same caution: do not pay the last dollar before the work is done. This site does not collect your contact details for a contractor marketplace. If you want names, the contractor block on a published estimate is the existing referral path. [[homeguide-fence]]" },
    ],
  },
  {
    slug: "drywall-cost-and-quantities",
    title: "Drywall cost, sheets, and mud",
    description:
      "Drywall at $1.50–$3.50 per square foot installed, sheets at 32 square feet, and mud at 10 gallons per 1,000 square feet from USG’s J1969 submittal.",
    dek: "The dollar range is HomeGuide’s. The sheet and the mud rate are a brand submittal plus the same guide’s matching rule of thumb. Tape is a range, not a single roll.",
    updated: "December 5, 2026",
    projectTypes: ["drywall", "basement"],
    toolSlugs: ["drywall-calculator", "paint-calculator"],
    related: ["interior-paint-planning", "permit-basics", "basement-egress-window-cost"],
    sources: ["homeguide-drywall", "usg-compound"],
    faq: [
      {
        question: "How many sheets are in a 12×12 bedroom?",
        answer: "HomeGuide’s how-to table says 10–12 sheets for the walls and 12–18 including the ceiling. Their own cost table says a 12×12 bedroom is 380–530 square feet of drywall and $580–$1,800 installed. Divide by 32 if you want a 4×8 count from the square feet.",
      },
      {
        question: "How much mud is that?",
        answer: "USG Sheetrock All Purpose compound covers about 10 gallons per 1,000 square feet. HomeGuide says one gallon covers 100 square feet, or about three 4×8 sheets. Same rate. A 4.5 gallon pail is the package USG lists.",
      },
    ],
    blocks: [
      { type: "p", text: "HomeGuide’s drywall guide, September 8, 2025, prices installation at $1.50–$3.50 per square foot of wall, or $30–$70 per sheet including hang, tape, and finish. Materials alone are $0.50–$0.80 per square foot. Labor and finishing are $1.00–$2.70. A ceiling is $1.50–$3.80. A 12×12 bedroom is $580–$1,800. A drywall materials list is on [[hub:drywall-cost]]. [[homeguide-drywall]]" },
      { type: "h2", text: "Sheets" },
      { type: "p", text: "The same page lists common panels as 4×8, 4×10, and 4×12, which are 32, 40, and 48 square feet, and common thicknesses of 1/2 or 5/8 inch. Sheet prices alone are $10–$20, or $12–$20 for Sheetrock specifically. Their counting steps say not to subtract doors and windows; the calculator lets you set the opening deduction to zero if you want to follow that, or leave a doorway out if you would rather not buy board for it. The full drywall estimate subtracts openings and then adds 10 percent waste before rounding up to a sheet. [[homeguide-drywall]]" },
      { type: "h2", text: "Mud and tape" },
      { type: "p", text: "USG’s All Purpose submittal J1969, revised June 2022, says coverage is about 10 gallons per 1,000 square feet, packed in a 4.5 gallon pail or a 3.5 or 4.5 gallon carton. That is the rate for embedding tape and the finish coats they describe, not a skim of the whole wall. HomeGuide’s tape note is 10–16 feet per 4×8 sheet, and 120–250 feet for a 12×12 bedroom. Buy toward the high end of that range. [[usg-compound]] [[homeguide-drywall]]" },
      { type: "p", text: "Finish level changes the labor price more than the sheet count. HomeGuide’s level table runs from $0.85–$1.90 at level 0 (hung, no tape) to $1.75–$3.50 at level 5. Replacing drywall, with removal, is $2–$6 per square foot. A permit, on that page, is not required to patch what is already there and is $50–$400 when you are finishing new area. [[homeguide-drywall]]" },
    ],
  },
  {
    slug: "interior-paint-planning",
    title: "Interior paint planning",
    description:
      "Gallons from Sherwin-Williams coverage of 350–400 sq ft and HomeGuide’s 300–400. Painted rooms on that cost page run $300–$1,000 for walls only.",
    dek: "Coverage is a data sheet. The price of a painted room is mostly labor. Measure the walls the way the cost guide measures them, then round the gallons up.",
    updated,
    projectTypes: ["painting"],
    toolSlugs: ["paint-calculator"],
    related: ["drywall-cost-and-quantities", "how-to-read-a-quote"],
    sources: ["sw-superpaint", "sw-calculator", "homeguide-paint"],
    faq: [
      {
        question: "How many gallons for a 12×12 room?",
        answer: "Walls are 2 × (12+12) × 8 = 384 square feet before openings. Subtract 21 for a door and 16 for a window and you have 347. Two coats at 350 square feet per gallon is just under 2 gallons, which rounds up to 2. The ceiling is another gallon at that coverage.",
      },
      {
        question: "What does the room cost if someone else paints it?",
        answer: "HomeGuide’s February 6, 2026 guide says $300–$1,000 for walls and $600–$2,000 with ceiling and trim. Labor is $1–$3 per square foot, and many painters charge a $250–$500 minimum. DIY supplies for a 12×12 are $150–$300 on that page.",
      },
    ],
    blocks: [
      { type: "p", text: "Sherwin-Williams SuperPaint Interior Latex, product data sheet dated August 2026, covers 350–400 square feet per gallon at 4 mils wet and 1.5 mils dry. Recoat is 4 hours at 77°F and 50 percent humidity. The sheet says two coats help when you are hiding a previous color or coating new drywall. A paint materials list is on [[hub:interior-painting-cost]]. [[sw-superpaint]]" },
      { type: "p", text: "HomeGuide’s painting guide, February 6, 2026, uses a wider 300–400 square feet per gallon and a measuring method you can do with a tape: perimeter times height, minus 21 square feet per door and 16 per window. Their worked example is a 10×12 room with 8 foot ceilings: 44 feet of perimeter, 352 square feet of wall before openings. The calculator uses that opening deduction and starts coverage at 350, the low end of the SuperPaint sheet, so the gallons do not depend on perfect hide. [[homeguide-paint]] [[sw-superpaint]]" },
      { type: "h2", text: "Primer is a second can" },
      { type: "p", text: "Sherwin-Williams’ paint-calculator FAQ says a gallon of primer covers about 200–300 square feet. HomeGuide prices primer at $15–$30 a gallon and wall paint at $15–$50. The calculator plans primer at 250 square feet per gallon, the middle of the Sherwin-Williams range, and only if you turn it on. New drywall is the case the SuperPaint sheet tells you to prime, or to use two finish coats. [[sw-calculator]] [[homeguide-paint]] [[sw-superpaint]]" },
      { type: "h2", text: "The dollar range is mostly the crew" },
      { type: "p", text: "HomeGuide says labor is 70–85 percent of a room and runs $1–$3 per square foot, $400–$1,100 per room, or $20–$50 an hour. A 12×12 bedroom’s walls are $380–$1,400 on their size table, and walls plus trim and ceiling are $770–$2,900. Ceilings over 10 feet add 10–50 percent on that page. Paint the quantity with the calculator, then see whether the quote is a minimum-fee job. [[homeguide-paint]]" },
      { type: "note", text: "The BuildItCost painting materials list uses its own coverage by tier (320, 370, or 400 square feet per gallon) and its own door and window sizes. Those are close to the 350–400 sheet and to HomeGuide’s 21 and 16 square foot deductions, not identical. The paint calculator follows the sources above. The full estimate follows the price file." },
    ],
  },
  {
    slug: "paver-base-sand-and-cost",
    title: "Paver base, sand, and cost",
    description:
      "Paver patios at $10–$17 or $10–$30 per square foot, a gravel base at $2–$5, and Techniseal RG+ at 60–120 or 25–40 square feet per 50 lb bag.",
    dek: "The pavers are the visible part. The published cost pages spend as much attention on the base, the sand, and the edge. The bag of polymeric sand is a coverage chart, not a guess.",
    updated,
    projectTypes: ["patio"],
    toolSlugs: ["paver-calculator", "gravel-calculator"],
    related: ["concrete-vs-pavers", "concrete-patio-cost", "gravel-driveway-cost"],
    sources: ["homeguide-patio", "homeguide-concrete-patio", "techniseal"],
    faq: [
      {
        question: "How deep is the base?",
        answer: "HomeGuide’s December 23, 2025 patio guide prices a compacted gravel foundation of 4–10 inches at $2–$5 per square foot installed. The patio materials list uses 4 inches, or 6 inches on the deep variant. Bedding sand on that cost page is $15–$50 per cubic yard.",
      },
      {
        question: "How many bags of polymeric sand?",
        answer: "Techniseal RG+, data sheet updated December 21, 2022, covers 60–120 square feet per 50 lb bag on narrow joints and 25–40 on wide joints. A 168 square foot patio is 2 bags at the generous narrow rate and 3 at the tight one.",
      },
    ],
    blocks: [
      { type: "p", text: "HomeGuide’s December 23, 2025 patio guide prices brick or concrete pavers at $10–$17 per square foot installed, with materials at $4–$7 and labor at $6–$10. The July 10, 2025 concrete patio guide’s comparison row is wider: $10–$30. Permeable pavers on the December page are $8–$30. Use the row that matches the product, and say which page you used. The installed ranges and a materials list also live on [[guide:concrete-vs-pavers]] and [[hub:paver-patio-cost]]. [[homeguide-patio]] [[homeguide-concrete-patio]]" },
      { type: "h2", text: "Base, bedding, edge" },
      { type: "ul", items: [
        "Compacted gravel, 4–10 inches: $2–$5 per square foot installed.",
        "Bedding sand: $15–$50 per cubic yard, or $50–$150 per ton.",
        "Edging: $5–$18 per linear foot.",
        "Sealant: $2–$10 per square foot.",
        "A permit, on this page: $200–$300 for most patios up to 400 square feet.",
      ] },
      { type: "p", text: "The materials list’s default is 4 inches of gravel and 1 inch of sand, then waste. The calculator applies your waste percent to all three quantities and rounds pavers up from the face size you type. Piece count is meaningless until that face matches the bundle. [[homeguide-patio]]" },
      { type: "h2", text: "Joint sand" },
      { type: "p", text: "Techniseal RG+ is a 50 lb polymeric sand for joints from 1/16 inch to 1 inch, at least 1.5 inches deep, over a draining sand bed. Coverage is 60–120 square feet per bag for narrow joints and 25–40 for wide ones. The sheet wants a plate compactor and a full day without rain. The calculator shows both ends of the range you select so a deep joint does not leave you a bag short. [[techniseal]]" },
    ],
  },
  {
    slug: "deck-boards-joists-and-cost",
    title: "Deck boards, joists, and cost",
    description:
      "Joists at 16 inches on center, boards from a face width you set, and HomeGuide’s February 2026 installed ranges for pine, cedar, and composite decks.",
    dek: "The framing count comes from the same function as a published deck estimate. The dollars come from one HomeGuide page, split by material and by how high the deck sits.",
    updated,
    projectTypes: ["deck", "decking"],
    toolSlugs: ["deck-board-calculator", "lumber-calculator", "stair-calculator"],
    related: ["wood-vs-composite-deck", "permit-basics"],
    sources: ["homeguide-deck", "quikrete-1101"],
    faq: [
      {
        question: "How many boards are on a 16×12 deck?",
        answer: "The area is 192 square feet. A 5.5 inch by 12 foot board covers 5.5 square feet. With 10 percent waste that is 39 boards. Change the face width if the composite plank you are buying is not 5.5 inches.",
      },
      {
        question: "What does that deck cost installed?",
        answer: "HomeGuide’s size table for pressure-treated pine on a one-story house lists a 12×16, which is the same 192 square feet, at $4,800–$9,600. That is the $25–$50 row. Composite on the material table is $40–$80, which would be a different total.",
      },
    ],
    blocks: [
      { type: "p", text: "The deck calculator and the published deck estimate share one framing function. Joists are 16 inches on center along the length, plus the end joist. Beams are doubled, one row if the joist span is 8 feet or less and two rows if it is wider. Posts sit about every 6 feet under those beams. Footings are 12 inch rounds, and the bags use QUIKRETE’s 0.60 cubic foot yield. None of that is an engineered span table. A new-deck materials list is on [[hub:deck-building-cost]]; board replacement on an existing frame is on [[hub:deck-board-cost]]. [[quikrete-1101]]" },
      { type: "h2", text: "Boards are the line you can change" },
      { type: "p", text: "Coverage is the face width in feet times the board length. The materials list’s 5.5 inch face is what a nominal 6 inch board actually shows. Composite and some hardwoods are sold in other widths, so the field is editable and the count rounds up after waste. Hidden clips and screws are on the full estimate, not in this count. [[homeguide-deck]]" },
      { type: "h2", text: "Price the height, not only the board" },
      { type: "p", text: "HomeGuide’s February 10, 2026 page: pine $25–$50 per square foot installed, cedar $30–$47, composite $40–$80. A ground-level wood deck is $25–$30. A second-story wood deck is $50–$60. Railing is $20–$60 per foot extra, and stairs are $1,400–$2,600. A 16×12 at the pine row is the 12×16 line in their size table: $4,800–$9,600. [[homeguide-deck]]" },
      { type: "p", text: "Their DIY material band for pine is $14–$28 per square foot, or $2,000–$4,000 for a 12×12 you build yourself. That is the check on a materials-only estimate: if your published material total is far outside $14–$28 a foot for a simple pine deck, the tier or the railing is doing the work, not a quiet error in the joists. [[homeguide-deck]]" },
    ],
  },
  {
    slug: "mulch-and-topsoil-coverage",
    title: "Mulch and topsoil coverage",
    description:
      "One cubic yard of mulch covers 324 square feet at 1 inch or 108 at 3 inches, from UF/IFAS. Depth past 3 inches is the limit that page actually recommends.",
    dek: "This is a coverage article, not a price article. The extension page gives the depth and the yards. It does not give a delivered price worth repeating.",
    updated,
    projectTypes: ["patio", "driveway"],
    toolSlugs: ["mulch-calculator", "soil-calculator", "cubic-yard-converter"],
    related: ["gravel-driveway-cost", "plan-a-concrete-slab"],
    sources: ["uf-mulch"],
    faq: [
      {
        question: "How many yards for a 20 by 4 foot bed at 3 inches?",
        answer: "Eighty square feet times 3 inches, divided by 324, is 0.74 cubic yards. At the 3 inch rate UF/IFAS publishes, one yard covers 108 square feet, and 80 ÷ 108 is the same 0.74.",
      },
      {
        question: "Can I use the same math for topsoil?",
        answer: "The cubic-yard conversion is the same geometry. UF/IFAS is writing about mulch depth around plants, including the warning not to exceed about 3 inches. Topsoil used to raise a grade is a different depth, and you should not import the 3 inch plant limit into a grading job.",
      },
    ],
    blocks: [
      { type: "p", text: "UF/IFAS Gardening Solutions says one cubic yard of mulch covers 324 square feet at 1 inch and 108 square feet at 3 inches, about a 10 by 10 bed. The arithmetic is square feet times inches, divided by 324. Florida-Friendly Landscaping, as that page reports it, wants about 3 inches around established plants and about 1 inch around seedlings, herbs, and small vegetables. [[uf-mulch]]" },
      { type: "h2", text: "The limits that matter more than the yards" },
      { type: "ul", items: [
        "Do not go past about 3 inches. Deeper mulch can shed water away from the roots.",
        "Keep it off the trunk. A foot of bare ground at a large tree, a couple of inches at a small plant. Piling mulch on the bark holds moisture and invites rot.",
        "Replenish when the settled layer falls below 2 inches. Do not scrape the bed down to bare soil to do it.",
        "The mulched area under a tree should reach at least 8 feet across, and farther if you can get to the drip line.",
      ] },
      { type: "p", text: "The page recommends organic mulch for planting beds and does not recommend rock, gravel, or rubber as mulch around plants. Rock belongs on a path or a dry creek, with fabric under it so it does not sink. That is a planting rule, not a driveway rule. Gravel driveways are in the other guide. [[uf-mulch]]" },
      { type: "p", text: "No delivered price is quoted here. The extension page does not publish one, and a nursery’s weekly special would be out of date before the next reload. The calculator will turn a bag’s cubic feet, the number printed on that bag, into a bag count. Leave the bag size blank if you are ordering bulk yards. [[uf-mulch]]" },
    ],
  },
  {
    slug: "concrete-vs-asphalt-driveway",
    title: "Asphalt vs. concrete driveway cost",
    description:
      "HomeGuide puts asphalt driveways at $5–$12+ per sq ft and concrete at $6–$15. A 20×20 comparison, thickness, and why gravel is both $1–$3 and $4–$10.",
    dek: "Asphalt is the cheaper installed surface on HomeGuide’s comparison table, at $5–$12+ per square foot against concrete at $6–$15. Lifespan and the gravel disagreement still belong on the same page.",
    updated: "December 5, 2026",
    projectTypes: ["driveway", "concrete"],
    toolSlugs: ["asphalt-calculator", "concrete-slab", "gravel-calculator"],
    related: ["gravel-driveway-cost", "concrete-cost-per-yard", "concrete-patio-cost"],
    sources: ["homeguide-asphalt", "homeguide-gravel", "homeguide-concrete"],
    faq: [
      {
        question: "Is asphalt cheaper than concrete?",
        answer: "On HomeGuide’s May 28, 2025 comparison table, yes: asphalt is $5–$12+ per square foot installed and a concrete driveway is $6–$15. Asphalt labor on that page is $3–$6+ and materials are $2–$6+. Concrete still has the longer life on that table, 30–40 years against 15–30 for asphalt. Gravel is a third option, but that table’s $1–$3 does not match the gravel driveway guide’s $4–$10.",
      },
      {
        question: "What does a 20×20 driveway cost on this page?",
        answer: "HomeGuide’s May 28, 2025 asphalt guide says $2,000–$4,800 for a 20×20, which is 400 square feet at $5–$12. Some contractors, that page notes, have a minimum around $2,000, which is why the small-driveway rows are marked. The same 400 square feet at the concrete row of $6–$15 is $2,400–$6,000; that concrete total is the table’s rate times the area, not a separate size line on the asphalt page.",
      },
      {
        question: "What does a concrete vs. asphalt driveway cost for 20×20?",
        answer: "For 400 square feet, the asphalt guide’s own 20×20 line is $2,000–$4,800. Concrete at $6–$15 per square foot on the same table is $2,400–$6,000. Recycled asphalt on that page is $4–$9 per square foot, and porous asphalt is $7–$15.",
      },
      {
        question: "How thick is the asphalt?",
        answer: "The same guide says a residential drive is 2–3 inches of asphalt over 6–8 inches of compacted gravel, and 3–4 inches of asphalt over 8–10 inches of base if the vehicles are heavier.",
      },
    ],
    blocks: [
      { type: "h2", text: "Which is cheaper?" },
      { type: "p", text: "Asphalt is cheaper on HomeGuide’s May 28, 2025 driveway comparison: $5–$12+ per square foot installed, against $6–$15 for concrete. A 20×20 asphalt drive on that page is $2,000–$4,800. Labor is $3–$6+ and materials are $2–$6+. Recycled asphalt is $4–$9. Porous asphalt is $7–$15, which overlaps the concrete band. [[homeguide-asphalt]]" },
      {
        type: "table",
        caption: "Driveway surfaces, HomeGuide asphalt guide, May 28, 2025",
        headers: ["Surface", "Installed per sq ft", "Life on that table"],
        rows: [
          ["Asphalt", "$5–$12+", "15–30 years"],
          ["Concrete", "$6–$15", "30–40 years"],
          ["Gravel", "$1–$3", "Up to 100 years"],
          ["Pavers", "$10–$30", "25–75 years"],
        ],
      },
      {
        type: "table",
        caption: "The 20×20 asphalt total is HomeGuide’s size line. The other totals apply that page’s per-square-foot rows to the footprint, including the driveway hub’s 16×50 wide / two-car example.",
        headers: ["Footprint", "Asphalt at $5–$12", "Concrete at $6–$15"],
        rows: [
          ["20×20 (400 sq ft)", "$2,000–$4,800", "$2,400–$6,000"],
          ["16×50 wide drive (800 sq ft)", "$4,000–$9,600", "$4,800–$12,000"],
        ],
      },
      { type: "p", text: "The gravel cell is the one to treat carefully. HomeGuide’s own gravel driveway guide, December 18, 2025, says $4–$10 per square foot installed. A quote at $6 is “high” against the asphalt page’s comparison and “in range” against the gravel article. Name the source when you use either number. The longer gravel write-up is on [[guide:gravel-driveway-cost]]. [[homeguide-gravel]] [[homeguide-asphalt]]" },
      { type: "h2", text: "When concrete still wins" },
      { type: "p", text: "The same comparison table gives concrete a 30–40 year life against 15–30 for asphalt. Sealing an asphalt drive is $1–$2 per square foot every few years on that guide, and resurfacing is $3–$7. Those maintenance rows are part of why a higher first cost can still be the cheaper surface over the life on the table. Concrete also matches a house with a concrete patio or walk; patio ranges are on [[guide:concrete-patio-cost]]. [[homeguide-asphalt]]" },
      { type: "h2", text: "Concrete yards are still the truck’s unit" },
      { type: "p", text: "The January 2026 concrete page lists a 20×24 driveway, 8.88 yards, at $1,060–$1,270 for concrete plus delivery. That volume is a 6 inch slab (480 square feet × 0.5 ÷ 27). It is not the installed $6–$15. A materials list for the rectangle is on [[hub:driveway-cost]]; the slab list is on [[hub:concrete-slab-cost]]. Yard prices are on [[guide:concrete-cost-per-yard]]. [[homeguide-concrete]] [[homeguide-asphalt]]" },
      { type: "p", text: "Use the slab calculator for the concrete yards and the gravel calculator for the base either surface sits on. The asphalt page’s 6–8 inch gravel base is deeper than the 4 inch default, so change the depth before you order. [[homeguide-asphalt]]" },
    ],
  },
]
