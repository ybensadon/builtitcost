import type { FaqEntry } from "@/lib/jsonld"

export const CFPB_LINKS = [
  {
    href: "https://www.consumerfinance.gov/ask-cfpb/what-is-a-home-equity-loan-en-106/",
    label: "CFPB: What is a home equity loan?",
  },
  {
    href: "https://www.consumerfinance.gov/ask-cfpb/what-is-a-home-equity-line-of-credit-heloc-en-107/",
    label: "CFPB: What is a HELOC?",
  },
  {
    href: "https://www.consumerfinance.gov/ask-cfpb/what-other-types-of-loans-are-similar-to-a-heloc-en-253/",
    label: "CFPB: What other loans are similar to a HELOC?",
  },
] as const

export const financeOptions: { title: string; text: string }[] = [
  {
    title: "Personal loan",
    text: "An unsecured installment loan is approved from credit and income. The house is not collateral, the payment is usually fixed, and the term is often a few years. The rate is often higher than a loan secured by the home, because the lender has no house to claim.",
  },
  {
    title: "HELOC",
    text: "A home equity line of credit is revolving credit secured by the home. You can draw during a set period, often about ten years, and the rate is often variable, so the payment can change. After the draw period, the balance is repaid and the payment can jump. Missing payments can put the house at risk.",
  },
  {
    title: "Home equity loan",
    text: "A home equity loan pays a lump sum, secured by the home, usually at a fixed rate and a fixed term. If you already have a mortgage, this is a second monthly payment. Upfront fees are common, so the monthly payment is not the whole cost.",
  },
  {
    title: "Cash-out refinance",
    text: "A cash-out refinance replaces the current mortgage with a larger one and pays you the difference. The new rate and term apply to the whole mortgage, not only the project, and closing costs apply to that larger loan.",
  },
  {
    title: "Credit card",
    text: "A card is revolving credit. Paying only the minimum can keep a balance for a long time, and card rates are often much higher than a loan secured by a home. A card can fit a small bill you pay off quickly. It is an expensive way to carry a remodel.",
  },
]

export const financingFaq: FaqEntry[] = [
  {
    question: "How is the monthly payment calculated?",
    answer:
      "The calculator uses the standard fixed-rate formula. Divide the annual rate you enter by 12, then compute principal times that monthly rate times (1 plus the monthly rate) to the power of the term, divided by that same growth minus one. At a zero rate, the payment is the principal divided by the number of months. Payments are rounded to the cent, and total interest is the sum of those payments minus the amount financed.",
  },
  {
    question: "Why is there no default interest rate?",
    answer:
      "A rate you did not type would look like a market fact. Today’s lender offers are not listed here. The example buttons fill the field so you can see the math. They are labeled as examples and are not a quote, an average, or a recommendation.",
  },
  {
    question: "Does the number I type include lender fees?",
    answer:
      "No. The formula treats the percent as the interest rate, divided into a monthly rate. A lender’s APR can fold in some fees, so an APR on a disclosure is not always the rate to type. The result also leaves out taxes, insurance, points, and closing costs.",
  },
  {
    question: "What does the labor toggle add?",
    answer:
      "On an estimate, the project cost starts as the material subtotal. Labor is a separate range and is not inside that subtotal. The toggle adds the midpoint of that range, the average of the low and high ends, and the label says so. You can still type a different project cost.",
  },
  {
    question: "Does this page connect me with a lender?",
    answer:
      "No. There is no application, no contact form, and no lender referral. The notes describe personal loans, HELOCs, home equity loans, cash-out refinances, and credit cards in general terms, and they link to the Consumer Financial Protection Bureau for the secured options.",
  },
  {
    question: "How is the payment on a construction loan calculated?",
    answer:
      "During the build, each month’s interest is the amount drawn so far times the annual rate divided by 12. Interest is paid monthly and the balance does not shrink. After the build, if you enter a term and a rate, the payment follows the standard fixed-rate formula on the balance. The calculator shows both.",
  },
  {
    question: "What is the difference between a home improvement loan and a HELOC?",
    answer:
      "A home improvement loan, as this page describes it, is paid as a lump sum at a fixed rate. A HELOC is revolving credit secured by the home, and the rate is often variable. The notes above link to the Consumer Financial Protection Bureau for both.",
  },
  {
    question: "How much does a home addition loan cost per month?",
    answer: "It depends on the loan amount, the rate you enter, and the term. Enter your numbers. The page does not assume a rate.",
  },
  {
    question: "What is a rehab loan calculator?",
    answer: "A payment calculator for money borrowed to repair or improve a home. Enter the amount, your rate, and the term. This page treats that amount as a single fixed-rate loan.",
  },
  {
    question: "Does the calculator include fees?",
    answer: "Only the optional upfront fee you type. It leaves out taxes, insurance, points, closing costs, and inspection charges.",
  },
]

export const remodelRoiFaq: FaqEntry[] = [
  {
    question: "What does cost recouped mean?",
    answer:
      "In the 2025 Cost vs. Value report, cost recouped is the estimated resale value of a defined project divided by that project’s estimated job cost. A figure over 100 percent means the report’s resale value is higher than its job cost. It is an estimate from cost data and surveys of real estate professionals, not a closed sale of your house.",
  },
  {
    question: "Why do some project types have no percentage?",
    answer:
      "A percentage is shown only when a BuildItCost project maps to a published category. A gazebo slab, a fence, a board-only deck resurface, and a generic room addition do not have an honest match in the 2025 report, so those pages say so and do not invent a rate.",
  },
  {
    question: "Can I apply the percentage to my material subtotal?",
    answer:
      "The page can multiply the published rate by your material subtotal and label the product as an illustration. The report’s job cost includes installation and a specific specification. Your subtotal is materials. The illustration is arithmetic, not a prediction of what a buyer will pay.",
  },
  {
    question: "Which regions are shown?",
    answer:
      "The report publishes a national average and nine regions. This site’s Pacific and Mountain price regions match two of those. The other price regions each cover more than one report region, so those estimates keep the national figure. City rows for the 119 markets are not copied here.",
  },
  {
    question: "How is the NAR report different?",
    answer:
      "The 2025 Remodeling Impact Report, from the National Association of REALTORS and the National Association of the Remodeling Industry, is a separate survey. Where a chart percent is shown from that report, it is labeled as NAR and is not mixed into the Cost vs. Value percentage. Dollar pairs from that PDF were not transcribed.",
  },
]
