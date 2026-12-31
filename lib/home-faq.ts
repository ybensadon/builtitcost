import { PRICE_AS_OF } from "@/data/prices"
import type { FaqItem } from "@/lib/types"

export function homeFaqs(): FaqItem[] {
  return [
    {
      question: "What is BuildItCost?",
      answer:
        "BuildItCost helps you plan a home project before you spend. Pick a project, a size and a city to see the costs and weigh your options. BuildItCost's figures are planning estimates, not quotes.",
    },
    {
      question: "How are BuildItCost planning estimates made?",
      answer:
        "BuildItCost builds planning estimates from sourced material prices and published wage and price data. AI-assisted tools combine those figures into a planning estimate for your project, so you can plan before getting quotes.",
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
        "Where a labor range exists, the installed estimate adds materials and labor. Sales tax, delivery, and permits are not included in it.",
    },
    {
      question: "Can I save or publish a page?",
      answer:
        "A draft of the project stays in this browser until you publish it. Publishing creates a public page with the quantities, the plan, and a link someone else can open. Publishing again creates a new page and leaves the old one as it was.",
    },
    {
      question: "Do you collect my contact information?",
      answer:
        "No. The quick estimate, the quote checker, and a published plan do not ask for your name, email, or phone, and they do not send anything. A plan you save stays in this browser. A share link only encodes the measurements.",
    },
  ]
}
