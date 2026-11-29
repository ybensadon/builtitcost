import { DISCLAIMER } from "@/lib/site"

export function Disclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <p className={compact ? "text-xs leading-5 text-muted-foreground" : "text-sm leading-6 text-muted-foreground"}>
      {DISCLAIMER}
    </p>
  )
}
