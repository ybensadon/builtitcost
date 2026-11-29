export function hashString(value: string): number {
  let hash = 2166136261
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function pickVariant<T>(options: readonly T[], salt: string): T {
  return options[hashString(salt) % options.length]
}
