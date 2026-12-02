export function locationMeta(city: string, state: string, multiplier: number): string {
  const factor = `${multiplier.toFixed(2)}×`
  const options = [
    `Remodel materials lists for ${city}, ${state}, priced with a ${factor} regional factor. Waste is counted per line, and labor stays separate.`,
    `Remodel materials lists for ${city}, ${state}, priced with a ${factor} regional factor. Waste is counted per line, and labor stays separate. Not a quote.`,
    `Remodel materials lists for ${city}, ${state}, priced with a ${factor} regional factor. Waste is counted on every line, and the labor range stays separate.`,
    `Itemized remodel materials lists for ${city}, ${state}, priced with a ${factor} regional factor. Waste is counted per line, and labor is separate.`,
  ]
  const fit = options.find((text) => text.length >= 140 && text.length <= 155)
  if (fit) return fit
  return options.filter((text) => text.length <= 155).sort((a, b) => b.length - a.length)[0] ?? options[0]
}
