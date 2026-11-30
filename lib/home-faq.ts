import { PRICE_AS_OF } from "@/data/prices"
import type { FaqItem } from "@/lib/types"

export function homeFaqs(): FaqItem[] {
  return [
    {
      question: "What is BuildItCost?",
      answer:
        "BuildItCost is a materials list for a project you have not demolished yet. You pick a project type, enter a size and a city, and get quantities with waste and a planning price from the dated price file. It is not a contractor bid.",
    },
    {
      question: "Is it free, and do I need an account?",
      answer:
        "It is free, and you do not need an account. A draft stays in this browser. Publishing a page does not ask you to sign in.",
    },
    {
      question: "Where do the prices come from, and how current are they?",
      answer: `Prices are national planning averages in the price file dated ${PRICE_AS_OF}. The city you pick applies that region's multiplier. The methodology page at /methodology explains how a measurement becomes a line total. These figures are not a supplier quote and not a live market survey.`,
    },
    {
      question: "Does the total include labor, tax, delivery, or permits?",
      answer:
        "No. The total on an estimate is materials only. Labor is a separate range and is not added in. Sales tax, delivery, and permits are not in the materials subtotal.",
    },
    {
      question: "Can I save or publish a page?",
      answer:
        "A draft of the project stays in this browser until you publish it. Publishing creates a public page with the quantities, the plan, and a link someone else can open. Publishing again creates a new page and leaves the old one as it was.",
    },
    {
      question: "Do you share my contact information with contractors?",
      answer:
        "The quick estimate and the quote checker do not ask for your name, email, or phone, and they do not send anything. On a published estimate, the form labeled Get quotes from local pros saves your name, email, phone, and message in this app's database, attached to that estimate. Those details are not shown on the public page, and BuildItCost does not email them to contractors. Nothing in the app currently reads those saved requests to contact a pro. The form notes that a connected directory could use stored requests later.",
    },
  ]
}
