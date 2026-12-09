import type {
  PerformancePeriod,
  PerformancePoint,
  PerformanceReport,
  PerformanceTotals,
  ProfileDailyStats,
} from '../interfaces/PerformanceInterface'
import type { QuoteRequest } from '../interfaces/QuoteRequestInterface'
import { toLocalDateKey } from './availability'

const HOUR_MS = 60 * 60 * 1000

interface DateRange {
  start: string
  end: string
}

function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/** Soma dias de calendário a uma data AAAA-MM-DD. */
export function shiftDateKey(key: string, days: number): string {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + days)
  return toLocalDateKey(date.getTime())
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

/**
 * Intervalo atual e o anterior, de mesmo tamanho.
 * 7 e 30 dias terminam hoje; 12 meses começa no primeiro dia de 11 meses atrás.
 */
export function getPeriodRanges(period: PerformancePeriod, now: number): { current: DateRange; previous: DateRange } {
  const today = toLocalDateKey(now)
  if (period === 365) {
    const date = new Date(now)
    const start = toLocalDateKey(new Date(date.getFullYear(), date.getMonth() - 11, 1).getTime())
    const previousStart = toLocalDateKey(new Date(date.getFullYear(), date.getMonth() - 23, 1).getTime())
    return {
      current: { start, end: today },
      // Mesmo trecho do ano anterior (até o dia de hoje, um ano antes).
      previous: { start: previousStart, end: sameDayLastYear(today) },
    }
  }
  const start = shiftDateKey(today, -(period - 1))
  const previousEnd = shiftDateKey(start, -1)
  return {
    current: { start, end: today },
    previous: { start: shiftDateKey(previousEnd, -(period - 1)), end: previousEnd },
  }
}

function sameDayLastYear(key: string): string {
  const date = parseDateKey(key)
  const lastYear = new Date(date.getFullYear() - 1, date.getMonth(), 1)
  const lastDay = new Date(lastYear.getFullYear(), lastYear.getMonth() + 1, 0).getDate()
  lastYear.setDate(Math.min(date.getDate(), lastDay))
  return toLocalDateKey(lastYear.getTime())
}

function inRange(key: string, range: DateRange): boolean {
  return key >= range.start && key <= range.end
}

/** Totais do período a partir das estatísticas diárias e dos pedidos de orçamento. */
export function computePerformanceTotals(
  stats: readonly ProfileDailyStats[],
  requests: readonly QuoteRequest[],
  range: DateRange,
): PerformanceTotals {
  let views = 0
  let whatsappClicks = 0
  let phoneClicks = 0
  for (const day of stats) {
    if (!inRange(day.date, range)) continue
    views += day.views
    whatsappClicks += day.whatsappClicks
    phoneClicks += day.phoneClicks
  }

  const received = requests.filter((request) => inRange(toLocalDateKey(Date.parse(request.createdAt)), range))
  const responseHours = received
    .filter((request) => request.respondedAt)
    .map((request) => (Date.parse(request.respondedAt ?? '') - Date.parse(request.createdAt)) / HOUR_MS)

  return {
    views,
    whatsappClicks,
    phoneClicks,
    contacts: whatsappClicks + phoneClicks,
    quoteRequests: received.length,
    respondedRequests: responseHours.length,
    responseRate: received.length > 0 ? responseHours.length / received.length : null,
    averageResponseHours:
      responseHours.length > 0 ? responseHours.reduce((sum, hours) => sum + hours, 0) / responseHours.length : null,
  }
}

/** Série do gráfico: um ponto por dia (7 e 30 dias) ou por mês (12 meses), sem lacunas. */
export function buildPerformanceSeries(
  stats: readonly ProfileDailyStats[],
  period: PerformancePeriod,
  range: DateRange,
): PerformancePoint[] {
  const points = new Map<string, PerformancePoint>()
  if (period === 365) {
    const cursor = parseDateKey(range.start)
    const last = monthKey(parseDateKey(range.end))
    for (let key = monthKey(cursor); key <= last; cursor.setMonth(cursor.getMonth() + 1), key = monthKey(cursor)) {
      points.set(key, { key, views: 0, contacts: 0 })
    }
  } else {
    for (let key = range.start; key <= range.end; key = shiftDateKey(key, 1)) {
      points.set(key, { key, views: 0, contacts: 0 })
    }
  }

  for (const day of stats) {
    if (!inRange(day.date, range)) continue
    const point = points.get(period === 365 ? day.date.slice(0, 7) : day.date)
    if (!point) continue
    point.views += day.views
    point.contacts += day.whatsappClicks + day.phoneClicks
  }
  return [...points.values()]
}

/** Relatório completo de um prestador (os dados já devem estar filtrados por ele). */
export function buildPerformanceReport(
  stats: readonly ProfileDailyStats[],
  requests: readonly QuoteRequest[],
  period: PerformancePeriod,
  now: number,
): PerformanceReport {
  const { current, previous } = getPeriodRanges(period, now)
  return {
    period,
    granularity: period === 365 ? 'mes' : 'dia',
    startDate: current.start,
    endDate: current.end,
    totals: computePerformanceTotals(stats, requests, current),
    previous: computePerformanceTotals(stats, requests, previous),
    series: buildPerformanceSeries(stats, period, current),
  }
}

const integerFormatter = new Intl.NumberFormat('pt-BR')
const percentFormatter = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 })
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const MONTH_NAMES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]

export function formatCount(value: number): string {
  return integerFormatter.format(value)
}

export function formatResponseRate(rate: number | null): string {
  return rate === null ? '—' : percentFormatter.format(rate)
}

/** 0,5 → "30 min"; 5,2 → "5 h"; 30 → "1,3 dia". */
export function formatResponseHours(hours: number | null): string {
  if (hours === null) return '—'
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} min`
  if (hours < 24) return `${Math.round(hours)} h`
  const days = Math.round((hours / 24) * 10) / 10
  return `${days.toLocaleString('pt-BR')} ${days === 1 ? 'dia' : 'dias'}`
}

/** Rótulo curto do eixo: "09/12" (dia) ou "dez" (mês). */
export function formatPointLabel(key: string, granularity: PerformanceReport['granularity']): string {
  const [, month, day] = key.split('-')
  if (granularity === 'mes') return MONTHS[Number(month) - 1] ?? key
  return `${day}/${month}`
}

/** Rótulo completo, para dica e tabela: "09/12/2026" ou "dezembro de 2026". */
export function formatPointTitle(key: string, granularity: PerformanceReport['granularity']): string {
  const [year, month, day] = key.split('-')
  if (granularity === 'mes') return `${MONTH_NAMES[Number(month) - 1] ?? month} de ${year}`
  return `${day}/${month}/${year}`
}

export type TrendDirection = 'up' | 'down' | 'flat'

/** Variação percentual em relação ao período anterior; nula quando não há base de comparação. */
export function getTrend(current: number, previous: number): { direction: TrendDirection; percent: number } | null {
  if (previous <= 0) return null
  const percent = Math.round(((current - previous) / previous) * 100)
  return { direction: percent > 0 ? 'up' : percent < 0 ? 'down' : 'flat', percent }
}
