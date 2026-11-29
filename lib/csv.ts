import type { EstimateLine } from "@/lib/types"

function cell(value: string | number): string {
  const text = String(value ?? "")
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`
  return text
}

export function estimateToCsv(lines: EstimateLine[], materialTotal: number): string {
  const headers = [
    "Category",
    "Item",
    "Net quantity",
    "Unit",
    "Waste fraction",
    "Order quantity",
    "Packages",
    "Package",
    "Billed quantity",
    "Unit price",
    "Line total",
    "Notes",
  ]
  const rows = lines.map((line) => [
    line.category,
    line.name,
    line.netQuantity,
    line.unit,
    line.wasteFactor,
    line.orderQuantity,
    line.packages ?? "",
    line.packageLabel ?? "",
    line.billedQuantity,
    line.unitPrice,
    line.lineTotal,
    line.notes,
  ])
  rows.push(["", "Material subtotal", "", "", "", "", "", "", "", "", materialTotal, "Labor is not included"])
  return [headers, ...rows].map((row) => row.map(cell).join(",")).join("\n")
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
