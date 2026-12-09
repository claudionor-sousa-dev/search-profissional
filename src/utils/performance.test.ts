import { describe, expect, it } from 'vitest'
import type { ProfileDailyStats } from '../interfaces/PerformanceInterface'
import type { QuoteRequest } from '../interfaces/QuoteRequestInterface'
import {
  buildPerformanceReport,
  buildPerformanceSeries,
  computePerformanceTotals,
  formatResponseHours,
  getPeriodRanges,
  getTrend,
} from './performance'

// 9 de dezembro de 2026, 15h (horário local).
const NOW = new Date(2026, 11, 9, 15).getTime()

const day = (date: string, views: number, whatsappClicks = 0, phoneClicks = 0): ProfileDailyStats => ({
  providerId: 'p-01',
  date,
  views,
  whatsappClicks,
  phoneClicks,
})

function request(createdAt: Date, respondedAfterHours: number | null): QuoteRequest {
  return {
    id: `q-${createdAt.getTime()}`,
    providerId: 'p-01',
    clientName: 'Cliente',
    serviceName: 'Serviço',
    description: 'Descrição do pedido.',
    city: 'São Paulo',
    neighborhood: 'Centro',
    phone: '',
    whatsapp: '5511999999999',
    deadline: 'este-mes',
    status: respondedAfterHours === null ? 'nova' : 'respondida',
    createdAt: createdAt.toISOString(),
    respondedAt:
      respondedAfterHours === null ? null : new Date(createdAt.getTime() + respondedAfterHours * 3_600_000).toISOString(),
  }
}

describe('getPeriodRanges', () => {
  it('7 e 30 dias terminam hoje e são comparados ao mesmo número de dias anteriores', () => {
    expect(getPeriodRanges(7, NOW)).toEqual({
      current: { start: '2026-12-03', end: '2026-12-09' },
      previous: { start: '2026-11-26', end: '2026-12-02' },
    })
    expect(getPeriodRanges(30, NOW).current).toEqual({ start: '2026-11-10', end: '2026-12-09' })
  })

  it('12 meses começam no primeiro dia de 11 meses atrás e comparam com o ano anterior', () => {
    expect(getPeriodRanges(365, NOW)).toEqual({
      current: { start: '2026-01-01', end: '2026-12-09' },
      previous: { start: '2025-01-01', end: '2025-12-09' },
    })
  })
})

describe('computePerformanceTotals', () => {
  const range = { start: '2026-12-03', end: '2026-12-09' }

  it('soma só os dias do intervalo e junta WhatsApp e telefone em contatos', () => {
    const totals = computePerformanceTotals(
      [day('2026-12-02', 50, 9, 9), day('2026-12-03', 10, 2, 1), day('2026-12-09', 5, 1, 0)],
      [],
      range,
    )
    expect(totals).toMatchObject({ views: 15, whatsappClicks: 3, phoneClicks: 1, contacts: 4 })
  })

  it('calcula a taxa e o tempo médio de resposta das solicitações do período', () => {
    const totals = computePerformanceTotals(
      [],
      [
        request(new Date(2026, 11, 4, 10), 2),
        request(new Date(2026, 11, 5, 10), 6),
        request(new Date(2026, 11, 8, 10), null),
        request(new Date(2026, 10, 1, 10), 1), // fora do período
      ],
      range,
    )
    expect(totals).toMatchObject({ quoteRequests: 3, respondedRequests: 2, averageResponseHours: 4 })
    expect(totals.responseRate).toBeCloseTo(2 / 3)
  })

  it('não inventa taxa nem tempo de resposta quando não há solicitações', () => {
    expect(computePerformanceTotals([], [], range)).toMatchObject({ responseRate: null, averageResponseHours: null })
  })
})

describe('buildPerformanceSeries', () => {
  it('preenche com zero os dias sem dados', () => {
    const series = buildPerformanceSeries([day('2026-12-05', 4, 1, 1)], 7, { start: '2026-12-03', end: '2026-12-09' })
    expect(series.map((point) => point.key)).toEqual([
      '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09',
    ])
    expect(series[2]).toEqual({ key: '2026-12-05', views: 4, contacts: 2 })
    expect(series[0]).toEqual({ key: '2026-12-03', views: 0, contacts: 0 })
  })

  it('agrupa por mês no período de 12 meses', () => {
    const report = buildPerformanceReport([day('2026-03-02', 3), day('2026-03-28', 4, 1)], [], 365, NOW)
    expect(report.granularity).toBe('mes')
    expect(report.series).toHaveLength(12)
    expect(report.series.find((point) => point.key === '2026-03')).toEqual({ key: '2026-03', views: 7, contacts: 1 })
  })
})

describe('formatação e comparação', () => {
  it('formata o tempo de resposta na unidade mais legível', () => {
    expect(formatResponseHours(null)).toBe('—')
    expect(formatResponseHours(0.5)).toBe('30 min')
    expect(formatResponseHours(5.2)).toBe('5 h')
    expect(formatResponseHours(36)).toBe('1,5 dias')
  })

  it('compara com o período anterior apenas quando há base', () => {
    expect(getTrend(12, 10)).toEqual({ direction: 'up', percent: 20 })
    expect(getTrend(5, 10)).toEqual({ direction: 'down', percent: -50 })
    expect(getTrend(10, 10)).toEqual({ direction: 'flat', percent: 0 })
    expect(getTrend(10, 0)).toBeNull()
  })
})
