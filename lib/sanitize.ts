const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
const PHONE = /(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}/g

export function stripPersonal(value: string): string {
  return value
    .replace(EMAIL, "")
    .replace(PHONE, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.])/g, "$1")
    .trim()
}

export function clip(value: string, max: number): string {
  const clean = stripPersonal(value)
  return clean.length > max ? clean.slice(0, max).trim() : clean
}
