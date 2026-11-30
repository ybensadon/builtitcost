import type { GuideDef } from "@/data/resources/types"

const updated = "November 30, 2026"

export const costGuides: GuideDef[] = [
  {
    slug: "wood-fence-cost-per-foot",
    title: "Wood fence cost per foot",
    description:
      "Wood fence prices from HomeGuide’s December 2025 guide: $20–$50 a foot installed, with privacy, picket, and material splits kept as published ranges.",
    dek: "A straight wood fence is priced by the foot. The published ranges do not agree on every species, so this page keeps the spans and points you at the calculator for the piece count.",
    updated,
    projectTypes: ["fence"],
    toolSlugs: ["fence-calculator", "concrete-post-holes"],
    related: ["plan-a-wood-fence", "permit-basics", "how-to-read-a-quote"],
    sources: ["homeguide-fence", "quikrete-1101"],
    faq: [
      {
        question: "What does a 150 foot wood fence cost?",
        answer: "HomeGuide’s December 22, 2025 table lists $3,000–$7,500 installed for 150 linear feet of picket or privacy fence up to 6 feet tall, which is the same $20–$50 per foot.",
      },
      {
        question: "Are materials and labor split out?",
        answer: "Yes. HomeGuide lists materials at $10–$30 per foot and labor at $5–$20 per foot for wood overall. On a privacy fence up to 6 feet, the same page puts materials at $10–$30 and labor at $15–$20.",
      },
    ],
    blocks: [
      { type: "p", text: "HomeGuide’s wood fence guide, written December 22, 2025, puts a wood fence at $20–$50 per linear foot installed, or $4,000–$10,000 for a 200 foot run of picket or privacy fencing up to 6 feet. Materials on that page are $10–$30 per foot and labor is $5–$20. [[homeguide-fence]]" },
      { type: "h2", text: "Style changes the foot price" },
      { type: "p", text: "The same guide separates styles. Privacy is $25–$50 per foot installed at 6 feet and $50–$75 at 8 feet. Picket fencing, 3 to 5 feet tall, is $20–$40. Split rail is $15–$35. A later table on that page puts privacy materials and labor together at $25–$50 and picket or split rail at $15–$40. Read the $15 low end as the split-rail side of that pair, not as a privacy fence. [[homeguide-fence]]" },
      {
        type: "table",
        caption: "Installed wood fence, HomeGuide, December 22, 2025",
        headers: ["Style", "Per foot installed"],
        rows: [
          ["Privacy, 6 ft", "$25–$50"],
          ["Privacy, 8 ft", "$50–$75"],
          ["Picket, 3–5 ft", "$20–$40"],
          ["Split rail", "$15–$35"],
          ["Wood overall", "$20–$50"],
        ],
      },
      { type: "h2", text: "Species is a second range, not a single cedar price" },
      { type: "p", text: "HomeGuide’s species table is wide. Cedar privacy is $35–$40 per foot, while high-grade western red cedar privacy is $45–$90. Pressure-treated pine privacy is $45–$90, and low-grade untreated pine privacy is $20–$45. Those rows overlap the $20–$50 headline, and the high-grade rows sit above it. When you are comparing bids, name the species and the height or the ranges are not the same product. [[homeguide-fence]]" },
      { type: "h2", text: "What the foot price does not include" },
      { type: "ul", items: [
        "Old fence removal: $10–$20 per foot, including disposal.",
        "Yard grading: $500–$3,000. A small tree: $400–$1,200. A stump: $100–$400.",
        "Stain or paint: $2–$14 per foot. A survey: $200–$1,200.",
        "A fence permit, on this page: $40–$150, and it varies by locality.",
      ] },
      { type: "p", text: "Those adders are from the same HomeGuide page. A permit fee in one city is not a permit fee in another; Portland’s fence handout is about height triggers, not a flat dollar amount. [[homeguide-fence]]" },
      { type: "h2", text: "Count the pieces before you price the foot" },
      { type: "p", text: "A per-foot price hides the posts, rails, and pickets. The fence calculator uses an 8 foot bay, a post at each end, three rails on a privacy bay, and 5.5 inch boards butted tight. Concrete is a separate line: the materials list allows two 80 lb bags on a privacy post, and QUIKRETE’s sheet is the yield behind a hole you measure yourself. [[quikrete-1101]]" },
      { type: "note", text: "Labor in a BuildItCost fence estimate stays off the material subtotal. Use the published page to see both, and treat HomeGuide’s $20–$50 as the installed comparison, not as the material bag." },
    ],
  },
  {
    slug: "concrete-cost-per-yard",
    title: "Concrete cost per cubic yard",
    description:
      "Ready-mix from HomeGuide’s January 2026 page: $119–$147 a yard delivered, plus a $53 short-load adder. They also cite an NRMCA average of $108.",
    dek: "A cubic yard is the unit on the truck ticket. The published page uses more than one number, and the short-load fee is why a small pad does not divide cleanly.",
    updated,
    projectTypes: ["concrete", "driveway", "patio"],
    toolSlugs: ["concrete-slab", "cubic-yard-converter"],
    related: ["bags-vs-ready-mix", "concrete-slab-and-gazebo-pad", "concrete-patio-cost"],
    sources: ["homeguide-concrete", "quikrete-1101"],
    faq: [
      {
        question: "Why does the headline say $172 when the table says $147?",
        answer: "HomeGuide’s January 6, 2026 page lists a base of $119–$147 per yard with delivery up to 20 miles, and says a short load adds $53 per yard, “or about $172 per yard.” $119 + $53 = $172. Adding $53 to the top of the base is $200, which that sentence does not print. Both pieces of arithmetic use only their figures.",
      },
      {
        question: "How many bags replace a yard?",
        answer: "QUIKRETE No. 1101 yields about 0.60 cubic feet from an 80 lb bag. A yard is 27 cubic feet, so 45 bags before waste. That is a product yield, not a price.",
      },
    ],
    blocks: [
      { type: "p", text: "HomeGuide’s concrete price page, written January 6, 2026, says most homeowners pay $119–$147 per cubic yard with delivery up to 20 miles. The same page cites the NRMCA at $108 per yard on average. A full 10 yard truck, with delivery, is $1,169–$1,444 on that page. [[homeguide-concrete]]" },
      { type: "h2", text: "Short loads, Saturdays, and miles" },
      { type: "ul", items: [
        "Less than 10 cubic yards: add $53 per yard.",
        "Saturday delivery: add $8 per yard.",
        "Past 20 miles from the plant: $9.50 per mile.",
        "Color: add $31–$170 per yard. Stamped: add $45–$108 per yard.",
      ] },
      { type: "p", text: "Those adders are the table on the same page. The prose also describes a mixing-on-site fee that climbs as the load gets smaller: $60 for about 6 yards, up to $110 for 1–1.75 yards. A small residential pour is rarely a full truck. [[homeguide-concrete]]" },
      { type: "h2", text: "Their example pours are 6 inches thick" },
      { type: "p", text: "The project table lists a 10×10 shed at 1.85 yards and $320 for concrete plus delivery, a 12×12 patio at 2.66 yards and $460, and a 20×24 driveway at 8.88 yards and $1,060. Divide yards by area and multiply by 12: each of those is a 6 inch pour (1.85 × 27 ÷ 100 = 0.50 feet). A 4 inch, 10×10 pad is 1.23 yards, not 1.85. Use the calculator if your thickness is not theirs. [[homeguide-concrete]]" },
      { type: "p", text: "The same page says to add 5–10 percent for waste and spills, and that a second pour can leave a cold joint. The slab calculator’s waste field starts at 10 percent for that reason. [[homeguide-concrete]]" },
      { type: "note", text: "Installed flatwork is a different unit. This page’s own square-foot line is $5–$10 for plain concrete and $8–$18 for colored, stamped, or stained work. That installed range is labor and prep, not the truck ticket." },
    ],
  },
  {
    slug: "concrete-slab-and-gazebo-pad",
    title: "Concrete slab and gazebo pad cost",
    description:
      "What a small slab costs when the truck ticket and installed patio ranges stay apart, including the gap between a 4 inch pad and a 6 inch pad.",
    dek: "A gazebo pad is a small slab with a job to do. The yard count is geometry. The dollar range depends on whether you are reading a truck price or an installed patio price.",
    updated,
    projectTypes: ["concrete", "shed", "deck"],
    toolSlugs: ["concrete-slab", "concrete-column"],
    related: ["concrete-cost-per-yard", "bags-vs-ready-mix", "concrete-patio-cost"],
    sources: ["homeguide-concrete", "homeguide-concrete-patio", "quikrete-1101"],
    faq: [
      {
        question: "How thick is a patio slab?",
        answer: "HomeGuide’s concrete patio guide (July 10, 2025) says a standard residential patio is 4 inches, and 6 inches when it will carry a hot tub or an outdoor kitchen. Their concrete-price examples are 6 inch volumes.",
      },
      {
        question: "Can I bag a 10×10 pad?",
        answer: "A 4 inch, 10×10 pad is 1.23 cubic yards, or about 33.3 cubic feet. At 0.60 cubic feet per 80 lb bag that is 56 bags before waste. HomeGuide treats under a full truck as a short load. The full estimate bags pads under about 2 yards and prices larger ones as ready-mix.",
      },
    ],
    blocks: [
      { type: "p", text: "A gazebo, a shed, or a landing pad is usually a rectangle you can measure. The volume is length times width times thickness, divided by 27. A 10×10 pad at 4 inches is 1.23 cubic yards. The same pad at 6 inches is 1.85 yards, which is the shed line on HomeGuide’s January 2026 concrete table. [[homeguide-concrete]]" },
      { type: "h2", text: "Two different prices get quoted for the same pad" },
      { type: "p", text: "Concrete plus delivery for that 1.85 yard shed slab is $320 on the January 2026 page. That is the truck, not forms, gravel, or finish. HomeGuide’s July 10, 2025 patio guide prices a plain installed patio at $4–$12 per square foot, so a 100 square foot pad is $400–$1,200 installed in that table. The December 23, 2025 patio guide’s poured-concrete row is $5–$15 per square foot. A 10×10 on that row is $500–$3,500 for the whole patio market, not only concrete. [[homeguide-concrete]] [[homeguide-concrete-patio]] [[homeguide-patio]]" },
      {
        type: "table",
        caption: "Same 10×10 footprint, three published readings",
        headers: ["Reading", "Figure", "What it covers"],
        rows: [
          ["6 in truck ticket", "$320", "1.85 yd³ concrete + delivery"],
          ["Plain patio, July 2025", "$400–$1,200", "$4–$12 / sq ft installed"],
          ["Poured patio, Dec 2025", "$500–$3,500", "$5–$15 / sq ft, all patio types start higher"],
        ],
      },
      { type: "p", text: "The wide top end on the December table is the page’s all-material patio range applied to 100 square feet, not a claim that plain concrete hits $35. The poured-concrete row itself is $5–$15, or $500–$1,500 for 100 square feet. [[homeguide-patio]]" },
      { type: "h2", text: "Piers under a gazebo are not the slab" },
      { type: "p", text: "If the structure sits on tubes instead of a pad, switch to the column calculator. Four 12 inch tubes, 4 feet deep, are about 12.6 cubic feet before waste. QUIKRETE’s 80 lb yield is 0.60 cubic feet, so that set is 21 bags before waste and more after you add a waste factor. [[quikrete-1101]]" },
      { type: "p", text: "HomeGuide’s patio guide also lists a permit at $50–$400 depending on the locality and the project size. A detached landing and a pad poured against the house are not the same permit question. [[homeguide-concrete-patio]]" },
    ],
  },
  {
    slug: "concrete-patio-cost",
    title: "Concrete patio cost",
    description:
      "Plain concrete patios at $4–$12 or $5–$15 per square foot, depending on the HomeGuide page. Stamped and broom finishes stay in their own rows.",
    dek: "Two HomeGuide patio pages, five months apart, do not print the same plain-concrete range. Both are shown. Finish type moves the number more than the rectangle does.",
    updated,
    projectTypes: ["concrete", "patio"],
    toolSlugs: ["concrete-slab", "paver-calculator"],
    related: ["concrete-vs-pavers", "concrete-cost-per-yard", "concrete-slab-and-gazebo-pad"],
    sources: ["homeguide-concrete-patio", "homeguide-patio", "homeguide-concrete"],
    faq: [
      {
        question: "What does a 12×12 plain patio cost?",
        answer: "HomeGuide’s July 10, 2025 table lists $600–$1,700 for a 12×12 of plain concrete. That is 144 square feet at $4–$12. The December 23, 2025 size table, which mixes materials, lists $720–$5,000 for the same footprint.",
      },
      {
        question: "How long before you walk on it?",
        answer: "The July 2025 patio guide says 24–48 hours for foot traffic, about 3 days before pets, and about 30 days to fully cure. The December patio guide says a poured patio takes another 7–10 days to cure before you walk on it. Those two sentences do not match. Ask the installer which clock they mean.",
      },
    ],
    blocks: [
      { type: "p", text: "HomeGuide’s July 10, 2025 concrete patio guide prices plain concrete at $4–$12 per square foot installed and stained or stamped work at $8–$30. A basic 20×20 is $1,600–$4,800 on that page. Labor is described as roughly half to 60 percent of the job. [[homeguide-concrete-patio]]" },
      { type: "p", text: "The December 23, 2025 patio guide, which covers every surface, prices poured concrete at $5–$15 per square foot and stamped concrete at $8–$19. In the same article’s prose, a basic concrete patio is still described as $4–$12, and decorative work as $8–$30. The table and the paragraph on one page already span $4 to $15 for “plain.” [[homeguide-patio]]" },
      {
        type: "table",
        caption: "Finish ranges, HomeGuide concrete patio guide, July 10, 2025",
        headers: ["Finish", "Per square foot installed"],
        rows: [
          ["Plain / smooth", "$4–$12"],
          ["Broom", "$6–$13"],
          ["Exposed aggregate", "$7–$18"],
          ["Stained", "$8–$25"],
          ["Stamped", "$9–$30"],
          ["Epoxy coated, new slab", "$7–$22"],
        ],
      },
      { type: "h2", text: "Thickness, mesh, and the permit line" },
      { type: "p", text: "The July guide calls 4 inches standard and 6 inches the heavier section, and puts reinforcement at $1–$3 per square foot. Permits on that page are $50–$400. The January 2026 concrete page’s installed line for a typical 6 inch slab is $5–$10 plain and $8–$18 decorative, which sits inside the wider patio ranges rather than replacing them. [[homeguide-concrete-patio]] [[homeguide-concrete]]" },
      { type: "p", text: "A 20×20 plain patio at $4–$12 is $1,600–$4,800. The same footprint at the December poured-concrete row of $5–$15 is $2,000–$6,000. Quote both if you are explaining a bid that landed in the middle. [[homeguide-concrete-patio]] [[homeguide-patio]]" },
    ],
  },
  {
    slug: "gravel-driveway-cost",
    title: "Gravel driveway cost",
    description:
      "HomeGuide’s own gravel pages disagree: $4–$10 per square foot on the driveway guide, and $1–$3 on the asphalt comparison. Both ranges are named.",
    dek: "Order the stone in yards or tons, then read the installed price as a range with a source on each end. A quarry ticket and a contractor’s installed price are not the same number.",
    updated,
    projectTypes: ["driveway"],
    toolSlugs: ["gravel-calculator"],
    related: ["concrete-vs-asphalt-driveway", "paver-base-sand-and-cost"],
    sources: ["homeguide-gravel", "homeguide-asphalt", "homeguide-patio"],
    faq: [
      {
        question: "How much stone is on a 10 by 100 foot driveway?",
        answer: "HomeGuide’s December 18, 2025 guide walks that 1,000 square foot driveway at 4 inches to about 16.7 tons using 60 square feet per ton. The same page says one cubic yard covers about 75–80 square feet at that depth, which is a different way to order the same hole.",
      },
      {
        question: "Why is there a $1–$3 range and a $4–$10 range?",
        answer: "The gravel driveway guide (December 18, 2025) says $4–$10 per square foot installed. The asphalt driveway guide (May 28, 2025) lists gravel at $1–$3 per square foot in its comparison table. They are both HomeGuide. A bid should say which scope it matches.",
      },
    ],
    blocks: [
      { type: "p", text: "HomeGuide’s gravel driveway guide, written December 18, 2025, says $4–$10 per square foot installed, or about $4,000–$10,000 for a driveway 100 feet long and 10 feet wide. Delivered stone on that page runs $25–$50 a ton for crusher run, $30–$60 for crushed stone, $50–$100 for pea gravel, and $60–$150 for river rock. [[homeguide-gravel]]" },
      { type: "p", text: "Five months earlier, HomeGuide’s asphalt guide compared surfaces and listed a gravel driveway at $1–$3 per square foot installed. That is not a small rounding difference. The December driveway article is the one written as a gravel page; the May table is a comparison row. Show both when a quote looks “high” against the comparison and “normal” against the gravel article. [[homeguide-asphalt]] [[homeguide-gravel]]" },
      { type: "h2", text: "Depth and the extra you should order" },
      { type: "p", text: "The driveway guide wants 5–6 inches for a passenger car, in layers, and 8–12 inches under trucks or RVs. It says to order 10–15 percent extra for compaction and spillage. One ton covers about 60–80 square feet at 4 inches, and about 30 square feet if you double the depth to 8 inches. The calculator turns that coverage into a ton range per cubic yard: about 1.01–1.35. [[homeguide-gravel]]" },
      { type: "h2", text: "Edging, fabric, and grading" },
      { type: "ul", items: [
        "Edging or curbing: $5–$18 per linear foot on the driveway guide.",
        "Grading: $1–$3 per square foot.",
        "A culvert or drain: $500–$2,000.",
        "Challenging terrain: labor up 20–50 percent, as that page describes it.",
      ] },
      { type: "p", text: "A pea-gravel patio is yet another price. The December 23, 2025 patio guide lists it at $0.85–$2.80 per square foot, 2–6 inches deep, which is a landscape surface rather than a driveway section. Bulk gravel on that page is $15–$75 per cubic yard, and landscaping rock is $50–$160 per cubic yard. [[homeguide-patio]]" },
    ],
  },
  {
    slug: "cabinet-refacing-vs-new-doors",
    title: "Cabinet refacing versus new doors",
    description:
      "HomeGuide’s cabinet page: refacing $5,000–$13,000, refinishing $1,500–$4,500, and new stock or semi-custom boxes at $4,500–$15,000 for an average kitchen.",
    dek: "Refacing keeps the boxes and replaces the doors, the drawer fronts, and the visible skin. New boxes are a different scope. The published totals overlap, which is the useful part.",
    updated,
    projectTypes: ["cabinets", "kitchen"],
    toolSlugs: ["countertop-calculator"],
    related: ["countertop-cost-by-material", "plan-a-countertop-swap", "how-to-read-a-quote"],
    sources: ["homeguide-cabinets"],
    faq: [
      {
        question: "Is refacing always cheaper than new cabinets?",
        answer: "Not on these ranges. HomeGuide lists refacing at $5,000–$13,000 for an average kitchen and new stock or semi-custom cabinets at $4,500–$15,000 for the same size kitchen. The low end of new boxes can undercut refacing. Custom boxes are a different band: $15,000–$30,000.",
      },
      {
        question: "What is the per-foot version?",
        answer: "The same page, including installation: stock $100–$400 per linear foot, semi-custom $150–$700, custom $500–$1,200. Refacing is given as a kitchen total, not a foot price.",
      },
    ],
    blocks: [
      { type: "p", text: "HomeGuide’s cabinet and countertop guide (the byline is September 19, 2023; the page was fetched as a 2026 cost article) separates three ways to change the look of a kitchen without pretending they are the same job. [[homeguide-cabinets]]" },
      {
        type: "table",
        caption: "Average kitchen, HomeGuide cabinet guide",
        headers: ["Scope", "Published total"],
        rows: [
          ["Paint the cabinets", "$2,000–$6,500"],
          ["Refinish (strip and restain)", "$1,500–$4,500, or $4–$15 / sq ft"],
          ["Reface doors, fronts, and skin", "$5,000–$13,000"],
          ["New stock or semi-custom boxes", "$4,500–$15,000"],
          ["New custom boxes", "$15,000–$30,000"],
        ],
      },
      { type: "p", text: "Refacing, in that article’s words, replaces the doors and drawer fronts and covers the box exteriors with veneer or laminate. Refinishing strips and recolors what you already have. New boxes throw out the carcase. If the layout changes, refacing does not move a sink or a corner, and the page says keeping the old counters only works when the new boxes match the old footprint. Stone is easy to crack during that swap. [[homeguide-cabinets]]" },
      { type: "h2", text: "Count doors before you pick a path" },
      { type: "p", text: "The BuildItCost cabinet materials list counts doors from the base run (about 0.65 per foot) and the wall run (about 0.7 per foot), plus about 0.4 drawer fronts per foot of base. A reface variant adds veneer for the frames and ends. That count is what you hand a door shop. The HomeGuide totals above are installed kitchen prices, not a price per door. [[homeguide-cabinets]]" },
      { type: "p", text: "IKEA boxes, as a separate line on the same page, are $3,000–$6,500 installed for an average 10×10 kitchen. That is a product-line total, not a species of wood. [[homeguide-cabinets]]" },
    ],
  },
  {
    slug: "countertop-cost-by-material",
    title: "Countertop replacement cost by material",
    description:
      "Installed countertop ranges from HomeGuide: laminate $20–$80, quartz $50–$200, granite $80–$150, and butcher block $50–$150 per square foot.",
    dek: "Shops sell square feet. The published ranges already include installation, and a few materials on the same page are described more than once.",
    updated,
    projectTypes: ["counters", "kitchen"],
    toolSlugs: ["countertop-calculator", "tile-flooring-calculator"],
    related: ["plan-a-countertop-swap", "cabinet-refacing-vs-new-doors"],
    sources: ["homeguide-cabinets"],
    faq: [
      {
        question: "What does an average counter replacement cost in total?",
        answer: "HomeGuide lists $1,500–$6,000 to replace countertops in an average kitchen of 100–200 square feet, and $1,000–$4,500 in a small kitchen of 70–100 square feet. Those totals sit beside the per-foot material table, not instead of it.",
      },
      {
        question: "Why does quartz appear twice?",
        answer: "The material table lists quartz at $50–$200 per square foot installed. A sentence above that table says solid-surface counters can cost more than $200 per square foot for premium materials “like quartz and recycled glass.” The table’s top is $200; the sentence allows a premium above it. Recycled glass in the table is $60–$250.",
      },
    ],
    blocks: [
      { type: "p", text: "HomeGuide’s cabinet and countertop guide says new countertops cost $50–$150 per square foot installed on average, then prints a material table that runs both below and above that sentence. Laminate is the low row. A few stones clear $200. [[homeguide-cabinets]]" },
      {
        type: "table",
        caption: "Installed price per square foot, HomeGuide material table",
        headers: ["Material", "Per square foot"],
        rows: [
          ["Laminate", "$20–$80"],
          ["Butcher block", "$50–$150"],
          ["Quartz", "$50–$200"],
          ["Granite", "$80–$150"],
          ["Marble", "$40–$150"],
          ["Quartzite", "$65–$150"],
          ["Soapstone", "$60–$130"],
          ["Concrete", "$50–$150"],
          ["Porcelain slab", "$50–$120"],
        ],
      },
      { type: "p", text: "An average kitchen on that page is $1,500–$6,000 for the counters alone. A 40 square foot run of laminate at $20–$80 is $800–$3,200. The same area in quartz at $50–$200 is $2,000–$8,000, which can clear the “average countertop” total because the average mixes materials. Multiply your square feet, from the calculator, by the row you are actually buying. [[homeguide-cabinets]]" },
      { type: "h2", text: "Square feet, not cabinet feet" },
      { type: "p", text: "The counter calculator uses a 25 inch depth, so a 14 foot base run is about 29 square feet before waste, or about 32 with the 8 percent the price file carries. Add 18 square feet if there is an island. That is the area to send a shop. Do not multiply a linear-foot cabinet price by the counter depth. [[homeguide-cabinets]]" },
      { type: "p", text: "The page calls laminate the affordable end and notes it is less durable than granite, solid surface, or quartz. It does not publish a year count for each material, so this article does not add one. [[homeguide-cabinets]]" },
    ],
  },
  {
    slug: "lvp-vs-laminate-vs-hardwood",
    title: "LVP versus laminate versus hardwood",
    description:
      "Flooring ranges from two HomeGuide pages that do not match: LVP is $4–$16, laminate is $4–$14 or $3–$8, and hardwood is $11–$25 or $6–$15 installed.",
    dek: "The February 2026 flooring guide and the June 2025 vinyl guide print different laminate and hardwood bands. LVP is the one number they share.",
    updated,
    projectTypes: ["flooring"],
    toolSlugs: ["tile-flooring-calculator"],
    related: ["how-to-read-a-quote", "interior-paint-planning"],
    sources: ["homeguide-flooring", "homeguide-lvp"],
    faq: [
      {
        question: "Which laminate number should I use?",
        answer: "HomeGuide’s flooring guide, February 5, 2026, lists laminate at $1–$6 for material and $4–$14 installed. Its luxury-vinyl guide, June 3, 2025, lists laminate at $3–$8 installed in a comparison table. The later, wider flooring page is the one written as a flooring survey. Keep the $3–$8 row visible so a low bid is not a surprise.",
      },
      {
        question: "Is LVP waterproof on these pages?",
        answer: "The June 2025 vinyl guide says luxury vinyl is waterproof and that steam mops are not considered safe for it. The February 2026 flooring guide describes laminate as not suitable for humid spaces. Those are the claims as printed, not a lab test repeated here.",
      },
    ],
    blocks: [
      { type: "p", text: "HomeGuide’s flooring installation guide, February 5, 2026, is the wider survey. Luxury vinyl plank is $2–$10 in material and $4–$16 installed. Laminate is $1–$6 and $4–$14. Solid hardwood is $4–$15 and $11–$25. Engineered wood is $2–$9 and $7–$20. [[homeguide-flooring]]" },
      { type: "p", text: "The luxury vinyl guide, June 3, 2025, agrees on LVP: $2–$10 material, $2–$6 labor, $4–$16 installed. Its comparison table does not agree on the neighbors. Laminate there is $3–$8 installed, and hardwood is $6–$15. A bid at $9 a foot for laminate is inside the 2025 row and inside the 2026 row. A bid at $13 is inside only the 2026 row. [[homeguide-lvp]]" },
      {
        type: "table",
        caption: "Installed price per square foot, two HomeGuide pages",
        headers: ["Floor", "Feb 5, 2026 flooring guide", "Jun 3, 2025 vinyl guide"],
        rows: [
          ["LVP", "$4–$16", "$4–$16"],
          ["Laminate", "$4–$14", "$3–$8"],
          ["Hardwood", "$11–$25", "$6–$15"],
          ["Engineered wood", "$7–$20", "Not in that table"],
        ],
      },
      { type: "h2", text: "What else lands on the invoice" },
      { type: "p", text: "The February flooring guide lists underlayment at $0.50–$3.50 per square foot installed, typically under laminate, vinyl, and hardwood. The June vinyl guide lists click-lock LVP material at $2–$12, glue-down at $2–$10, and peel-and-stick at $1–$7, and says removing carpet is $0.70–$1.60 per square foot. Subfloor replacement on that page is $2.20–$4.75 per square foot. [[homeguide-flooring]] [[homeguide-lvp]]" },
      { type: "p", text: "Boxes are the part you can count without a price. The flooring calculator takes square feet, a waste percent, and the coverage printed on the carton, then rounds up. Tile is the only floor in that tool that also orders thinset and grout. [[homeguide-flooring]]" },
      { type: "note", text: "The June 2025 vinyl page describes luxury vinyl thickness in millimeters (about 10–12, and “most” at 20–40). Wear layers are usually sold in mils, and this site’s price file labels LVP tiers that way. That millimeter sentence is not repeated here as a spec, because it does not match how wear layers are named on the products the estimator prices." },
    ],
  },
  {
    slug: "bags-vs-ready-mix",
    title: "Bags versus ready-mix concrete",
    description:
      "When a pour stays in 80 lb bags and when HomeGuide’s short-load fee ($53 a yard, or about $172) makes a truck the practical order. Yields are QUIKRETE’s.",
    dek: "The break is volume, waste, and whether a truck will show up for a partial load. The bag math is a data sheet. The truck math is a price page.",
    updated,
    projectTypes: ["concrete", "driveway", "fence"],
    toolSlugs: ["concrete-slab", "concrete-post-holes", "cubic-yard-converter"],
    related: ["concrete-cost-per-yard", "concrete-slab-and-gazebo-pad", "plan-a-concrete-slab"],
    sources: ["quikrete-1101", "homeguide-concrete"],
    faq: [
      {
        question: "How many 80 lb bags are in two cubic yards?",
        answer: "Two yards are 54 cubic feet. At 0.60 cubic feet per 80 lb bag, that is 90 bags before waste. With 10 percent waste it is 99 bags. That is a lot of mixing for one afternoon.",
      },
      {
        question: "What is a short load?",
        answer: "HomeGuide’s January 6, 2026 page says a full truck is about 10 cubic yards at $1,169–$1,444, and anything less adds $53 per yard. It also lists an on-site mixing fee from $60 to $110 as the load gets smaller.",
      },
    ],
    blocks: [
      { type: "p", text: "QUIKRETE Concrete Mix No. 1101, revised October 2022, yields about 0.30 cubic feet from a 40 lb bag, 0.45 from a 60 lb bag, and 0.60 from an 80 lb bag. A cubic yard is 27 cubic feet, so an 80 lb bag is 45 to the yard before waste. The calculator rounds any remainder up, including the 10×6×4 inch example on QUIKRETE’s training sheet, where 20 ÷ 0.60 is 33.3 bags. [[quikrete-1101]]" },
      { type: "h2", text: "What the truck charges for showing up small" },
      { type: "p", text: "HomeGuide’s January 2026 concrete page prices the yard at $119–$147 with delivery inside 20 miles, then adds $53 per yard under 10 yards and calls the result about $172. A 1.23 yard, 4 inch, 10×10 pad is a short load on that definition. The concrete-plus-delivery line for their 1.85 yard shed slab is $320, which is about $173 a yard and lines up with the short-load description rather than the $119 base. [[homeguide-concrete]]" },
      { type: "p", text: "The same page says the driver has about 90 minutes, or 300 revolutions, before the load starts to set. Bags do not have that clock. They do have a mixing limit: the data sheet wants at least 1 cubic foot of mixer capacity per 80 lb bag, and about 6 to 9 pints of water for that bag. [[homeguide-concrete]] [[quikrete-1101]]" },
      { type: "h2", text: "How the estimate chooses" },
      { type: "p", text: "The slab materials list prices pads under about 2 cubic yards as 80 lb bags and larger pads as ready-mix. Two yards is 90 bags before waste, which is the point where a short-load fee is usually less painful than a mixer marathon. Fence posts stay in bags either way: the holes are too small and too scattered for a truck. [[homeguide-concrete]]" },
      { type: "ul", items: [
        "Under 1 yard: bags, unless a supplier will mix a quarter-yard and you can place it before it sets.",
        "About 1–2 yards: price both. A short load plus the $60–$110 mixing fee can still beat 50-plus bags.",
        "Over 2 yards: the materials list uses ready-mix. Add 5–10 percent, which is the waste HomeGuide tells you to order.",
      ] },
    ],
  },
  {
    slug: "concrete-vs-pavers",
    title: "Concrete versus paver patios",
    description:
      "Poured concrete at $4–$15 per square foot and pavers at $10–$17 or $10–$30, from two HomeGuide patio pages that do not share one paver range.",
    dek: "Concrete wins the low end of the published tables. Pavers start higher and, on one of the two pages, stop lower. The base under the pavers is its own cost.",
    updated,
    projectTypes: ["patio", "concrete"],
    toolSlugs: ["concrete-slab", "paver-calculator"],
    related: ["concrete-patio-cost", "paver-base-sand-and-cost", "wood-vs-composite-deck"],
    sources: ["homeguide-concrete-patio", "homeguide-patio"],
    faq: [
      {
        question: "Which paver range is the right one?",
        answer: "The July 10, 2025 concrete patio guide lists a paver patio at $10–$30 per square foot. The December 23, 2025 patio guide lists concrete or brick pavers at $10–$17, and permeable pavers at $8–$30. The $10 floor is shared. The ceiling is not.",
      },
      {
        question: "Is a paver patio cheaper to do yourself?",
        answer: "The December 2025 guide says a poured concrete patio is the cheapest professionally installed option, and that a concrete paver patio is the cheapest DIY option because it skips the pour. Material for brick or concrete pavers on that page is $4–$7 per square foot, and labor is $6–$10.",
      },
    ],
    blocks: [
      { type: "p", text: "Put the two HomeGuide patio pages side by side and the concrete side is the wider, cheaper band. July 10, 2025: plain concrete $4–$12, pavers $10–$30, with a stated life of 30–50 years for concrete and 25–75 for pavers. December 23, 2025: poured concrete $5–$15, brick or concrete pavers $10–$17, natural stone $16–$35. [[homeguide-concrete-patio]] [[homeguide-patio]]" },
      {
        type: "table",
        caption: "Installed patio prices, two HomeGuide pages",
        headers: ["Surface", "July 10, 2025", "December 23, 2025"],
        rows: [
          ["Plain or poured concrete", "$4–$12", "$5–$15"],
          ["Stamped concrete", "$9–$30", "$8–$19"],
          ["Pavers", "$10–$30", "$10–$17 (permeable $8–$30)"],
          ["Wood deck, for scale", "$25–$50", "Deck page, not this one"],
        ],
      },
      { type: "p", text: "On a 12×14 patio (168 square feet) the July plain-concrete row is $700–$2,000 and the July paver row, at $10–$30, is $1,680–$5,040. The December paver row at $10–$17 is $1,680–$2,856. The low ends meet. The high ends do not. [[homeguide-concrete-patio]] [[homeguide-patio]]" },
      { type: "h2", text: "The base is not free on either one" },
      { type: "p", text: "The December guide prices a compacted 4–10 inch gravel foundation under pavers at $2–$5 per square foot installed, and bedding sand at $15–$50 per cubic yard or $50–$150 per ton. A permit on that page is $200–$300 for most patios up to 400 square feet. Edging is $5–$18 per foot. The paver calculator counts the gravel and the sand; it does not turn those into a bid. [[homeguide-patio]]" },
      { type: "p", text: "Life claims on the July page are 30–50 years for concrete and 25–75 for pavers. The December page says 25–50 years for concrete materials and up to 100 for high-quality brick or natural stone. Treat the “up to” figures as the top of a marketing range, not a warranty. [[homeguide-concrete-patio]] [[homeguide-patio]]" },
    ],
  },
  {
    slug: "wood-vs-composite-deck",
    title: "Wood versus composite decking",
    description:
      "HomeGuide’s February 2026 deck page: pressure-treated pine at $25–$50 per square foot installed, composite at $40–$80, and cedar at $30–$47.",
    dek: "The installed ranges overlap. Pine can cost as much as an entry composite deck, and a ground-level deck is a different row from a second-story one.",
    updated,
    projectTypes: ["deck", "decking"],
    toolSlugs: ["deck-board-calculator"],
    related: ["deck-boards-joists-and-cost", "concrete-vs-pavers", "permit-basics"],
    sources: ["homeguide-deck"],
    faq: [
      {
        question: "What is materials only?",
        answer: "HomeGuide’s February 10, 2026 deck page lists pressure-treated pine materials at $14–$28 per square foot and labor at $11–$22, totaling $25–$50. A DIY 12×12 is $2,000–$4,000 on that page, which is the material band times 144 square feet.",
      },
      {
        question: "How long does each one last, according to this page?",
        answer: "The same guide says a wood deck lasts 10–25 years and a composite deck lasts 25–50 years. It also says most deck repairs cost $750–$2,500.",
      },
    ],
    blocks: [
      { type: "p", text: "HomeGuide’s deck guide, written February 10, 2026, prices a new deck at $25–$50 per square foot and a replacement at $30–$55. Pressure-treated pine, the row those totals describe, is $25–$50 installed. Cedar is $30–$47. Composite is $40–$80, and the Trex row on the same table is $45–$70. A 12×12 of pine is $3,600–$7,200. A 20×20 is $10,000–$20,000. [[homeguide-deck]]" },
      {
        type: "table",
        caption: "Installed deck, HomeGuide, February 10, 2026",
        headers: ["Material or type", "Per square foot"],
        rows: [
          ["Pressure-treated pine", "$25–$50"],
          ["Cedar", "$30–$47"],
          ["Composite", "$40–$80"],
          ["Trex composite", "$45–$70"],
          ["Ground-level, wood", "$25–$30"],
          ["Second story, wood", "$50–$60"],
        ],
      },
      { type: "p", text: "The overlap is the point. A $45 pine deck and a $45 composite deck are both inside the published bands. Height moves wood as much as the board does: a detached floating deck with no rail is $20–$25, and a multi-level wood deck is $60–$100. Compare bids at the same height. [[homeguide-deck]]" },
      { type: "h2", text: "Adders that show up after the board price" },
      { type: "ul", items: [
        "Railing: $20–$60 per linear foot for wood or vinyl.",
        "Stairs: $1,400–$2,600 installed.",
        "Stain: $1.50–$4 per square foot. Paint: $2–$5.",
        "A permit: $50–$150, depending on size and place.",
        "An engineer: $100–$220 per hour when the design needs one.",
      ] },
      { type: "p", text: "The page also says many states skip a permit on a floating deck under 200 square feet that is not attached to the house. That is their summary, not a code section. Confirm it locally; the permit article on this site shows how far two cities’ fence rules already drift. [[homeguide-deck]]" },
      { type: "p", text: "Board counts do not care which price row you believe. The deck calculator uses the same joist spacing as a published estimate and lets you change the face width, because a composite board is not always 5.5 inches. [[homeguide-deck]]" },
    ],
  },
]
