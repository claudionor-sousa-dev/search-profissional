const DAY_MS = 24 * 60 * 60 * 1000

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso))
}

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso))
}

/** Data ISO de `days` dias atrás. */
export function daysAgo(days: number, from = Date.now()): string {
  return new Date(from - days * DAY_MS).toISOString()
}

export function isWithinLastDays(iso: string, days: number, now = Date.now()): boolean {
  return now - new Date(iso).getTime() <= days * DAY_MS
}
