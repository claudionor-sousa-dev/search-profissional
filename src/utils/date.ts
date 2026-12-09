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

/** Soma dias (aceita frações) a uma data, mantendo o horário. */
export function addDays(date: string | number, days: number): string {
  return new Date(new Date(date).getTime() + days * DAY_MS).toISOString()
}

/** Soma meses de calendário, mantendo dia e horário (31/01 + 1 mês = último dia de fevereiro). */
export function addMonths(date: string | number, months: number): string {
  const result = new Date(date)
  const day = result.getDate()
  result.setDate(1)
  result.setMonth(result.getMonth() + months)
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate()
  result.setDate(Math.min(day, lastDay))
  return result.toISOString()
}

/** Dias inteiros restantes até a data, arredondados para cima (0 se já passou). */
export function daysUntil(iso: string, now = Date.now()): number {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - now) / DAY_MS))
}
