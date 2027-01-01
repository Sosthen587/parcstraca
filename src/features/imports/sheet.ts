export type Cell = string | number | boolean | Date | null
export type Row = Cell[]

export interface RowIssue {
  line: number
  message: string
}

/** Clé de comparaison d'un en-tête : sans accents, majuscules ni ponctuation. */
export const headerKey = (value: unknown): string =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

export const clean = (value: Cell | undefined): string =>
  value === null || value === undefined
    ? ''
    : value instanceof Date
      ? value.toISOString().slice(0, 10)
      : String(value).replace(/\s+/g, ' ').trim()

export function toIsoDate(value: Cell | undefined): string | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString().slice(0, 10)
  const text = clean(value)
  const fr = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text)
  if (fr) return `${fr[3]}-${fr[2].padStart(2, '0')}-${fr[1].padStart(2, '0')}`
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : null
}

export function toNumber(value: Cell | undefined): number | null {
  const text = clean(value).replace(/\s/g, '').replace(',', '.')
  if (!text) return null
  const parsed = Number(text)
  return Number.isFinite(parsed) ? parsed : null
}

/** Transforme la première feuille en objets indexés par la clé d'en-tête, avec le numéro de ligne Excel. */
export function toRecords(
  rows: Row[],
): Array<{ line: number; cells: Record<string, Cell>; original: Record<string, string> }> {
  const headerIndex = rows.findIndex((row) => row.filter((cell) => clean(cell)).length >= 2)
  if (headerIndex < 0) return []
  const headers = rows[headerIndex].map((cell) => ({ key: headerKey(cell), label: clean(cell) }))
  return rows
    .slice(headerIndex + 1)
    .map((row, offset) => ({ row, line: headerIndex + offset + 2 }))
    .filter(({ row }) => row.some((cell) => clean(cell)))
    .map(({ row, line }) => {
      const cells: Record<string, Cell> = {}
      const original: Record<string, string> = {}
      headers.forEach((header, column) => {
        if (!header.key) return
        cells[header.key] = row[column] ?? null
        const text = clean(row[column])
        if (text) original[header.label] = text
      })
      return { line, cells, original }
    })
}

export const pick = (cells: Record<string, Cell>, ...keys: string[]): Cell => {
  for (const key of keys) if (cells[key] !== undefined && clean(cells[key])) return cells[key]
  return null
}
