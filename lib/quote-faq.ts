import { PRICE_AS_OF } from "@/data/prices"
import type { FaqItem } from "@/lib/types"

export function quoteCheckerFaqs(): FaqItem[] {
  return [
    {
      question: "What does the quote checker compare?",
      answer:
        "It compares the total you type with a materials subtotal and a separate labor range from the same estimator a full estimate uses. Where the quote falls is a planning check, not an appraisal and not a statement that the price is fair.",
    },
    {
      question: "Is the quote I type saved or sent anywhere?",
      answer: "No. The check runs in your browser. This page does not store the quote or send it to a server.",
    },
    {
      question: "Does the materials subtotal include labor?",
      answer:
        "No. Labor stays in its own range, labeled as not included. If you say the quote covers materials and labor, or you do not say, the planning range used for the comparison adds that labor range to the materials subtotal. The materials figure itself does not change.",
    },
    {
      question: "Where do the comparison numbers come from?",
      answer: `They come from the price file dated ${PRICE_AS_OF}, adjusted by the regional multiplier for the city you pick. The methodology page at /methodology describes the file. The checker does not invent a cost.`,
    },
    {
      question: "What should a quote list before I trust the comparison?",
      answer:
        "Materials with a unit, labor written apart from materials, a waste allowance, who pulls permits, and exclusions such as haul-away. The guide at /guides/how-to-read-a-quote walks through those lines. A cheaper quote that leaves one of them out is a different job.",
    },
    {
      question: "Is this a material and labor cost calculator?",
      answer:
        "It returns a materials subtotal and a separate labor range for the job you pick, then compares your quote to them. Labor is never folded into the materials figure.",
    },
    {
      question: "What should a building construction quotation include?",
      answer:
        "Materials with units, labor separate from materials, a waste allowance, permits and who pulls them, and exclusions. The same list is on /guides/how-to-read-a-quote and on /guides/checklists.",
    },
    {
      question: "Does the checker say whether my quote is fair?",
      answer: "No. It places the total below, within, or above a planning range. It is not an appraisal.",
    },
  ]
}
