import Link from "next/link"

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex min-w-0 max-w-full items-center after:mx-1.5 after:content-['/'] last:after:mx-0 last:after:content-none">
            {item.href ? (
              <Link href={item.href} className="underline-offset-4 hover:text-foreground hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className="min-w-0 text-foreground" {...(index === items.length - 1 ? { "aria-current": "page" as const } : {})}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
