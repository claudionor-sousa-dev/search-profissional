/** Períodos do painel de desempenho, em dias (365 = últimos 12 meses do calendário). */
export type PerformancePeriod = 7 | 30 | 365

/** Interações registradas no perfil público. */
export type ProfileEventType = 'profile-view' | 'whatsapp-click' | 'phone-click'

/** Interações de contato (WhatsApp ou telefone). */
export type ContactEventType = Exclude<ProfileEventType, 'profile-view'>

/** Totais de um dia (data local AAAA-MM-DD) para um prestador. */
export interface ProfileDailyStats {
  providerId: string
  date: string
  views: number
  whatsappClicks: number
  phoneClicks: number
}

export interface PerformanceTotals {
  views: number
  whatsappClicks: number
  phoneClicks: number
  /** Cliques no WhatsApp + no telefone. */
  contacts: number
  quoteRequests: number
  respondedRequests: number
  /** De 0 a 1; nulo quando não houve solicitações. */
  responseRate: number | null
  /** Nulo quando nenhuma solicitação foi respondida. */
  averageResponseHours: number | null
}

/** Um ponto do gráfico: um dia (AAAA-MM-DD) ou um mês (AAAA-MM). */
export interface PerformancePoint {
  key: string
  views: number
  contacts: number
}

export interface PerformanceReport {
  period: PerformancePeriod
  granularity: 'dia' | 'mes'
  /** Primeiro e último dia considerados (AAAA-MM-DD). */
  startDate: string
  endDate: string
  totals: PerformanceTotals
  /** Mesmos indicadores no período imediatamente anterior, para comparação. */
  previous: PerformanceTotals
  series: PerformancePoint[]
}
