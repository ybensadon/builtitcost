export function locationMeta(city: string, state: string, multiplier: number): string {
  const factor = `${multiplier.toFixed(2)}×`
  const options = [
    `Installed remodel estimates for ${city}, ${state}, priced with a ${factor} regional factor. Materials plus labor. Planning estimate, not a quote.`,
    `Installed remodel estimates for ${city}, ${state}, with a ${factor} regional factor. Compare materials and labor costs before you plan your own project.`,
    `Installed remodel estimates for ${city}, ${state}. Materials plus labor, priced with a ${factor} regional factor. Planning estimate, not a quote.`,
    `See installed remodel costs for ${city}, ${state}, with a ${factor} regional factor and materials plus labor. Planning estimate, not a quote.`,
  ]
  const fit = options.find((text) => text.length >= 140 && text.length <= 155)
  if (fit) return fit
  return options.filter((text) => text.length <= 155).sort((a, b) => b.length - a.length)[0] ?? options[0]
}
