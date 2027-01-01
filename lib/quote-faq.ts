import { PRICE_AS_OF } from "@/data/prices"
import type { FaqItem } from "@/lib/types"

export function quoteCheckerFaqs(): FaqItem[] {
  return [
    {
      question: "What does the quote checker compare?",
      answer:
        "It compares the total you type with the installed estimate, materials plus labor, for the same project. Where the quote falls is a planning check, not an appraisal and not a statement that the price is fair.",
    },
    {
      question: "Is the quote I type saved or sent anywhere?",
      answer: "No. The check runs in your browser. The quote is not stored or sent to a server.",
    },
    {
      question: "Does the installed estimate include labor?",
      answer:
        "Yes. The installed estimate is materials plus labor. If you say the quote covers materials only, or labor only, the check uses that part. If you say the quote covers materials and labor, or you do not say, the comparison uses the installed estimate.",
    },
    {
      question: "Where do the comparison numbers come from?",
      answer: `They come from the price file dated ${PRICE_AS_OF}. The methodology page at /methodology describes the file.`,
    },
    {
      question: "What should a quote list before I trust the comparison?",
      answer:
        "Materials with a unit, labor written apart from materials, a waste allowance, who pulls permits, and exclusions such as haul-away. The guide at /guides/how-to-read-a-quote walks through those lines. A cheaper quote that leaves one of them out is a different job.",
    },
    {
      question: "Is this a material and labor cost calculator?",
      answer:
        "It returns the installed estimate, materials plus labor, for the job you pick, then compares your quote to it.",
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
