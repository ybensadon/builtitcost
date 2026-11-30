import { sourceById } from "@/data/resources/sources"

export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\[\[[a-z0-9-]+\]\])/g)
  return (
    <>
      {parts.map((part, index) => {
        const match = /^\[\[([a-z0-9-]+)\]\]$/.exec(part)
        if (!match) return <span key={index}>{part}</span>
        const source = sourceById(match[1])
        return (
          <a key={index} href={source.url} rel="noopener noreferrer" className="font-medium text-primary underline-offset-4 hover:underline">
            {source.name}
          </a>
        )
      })}
    </>
  )
}
