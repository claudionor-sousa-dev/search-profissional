import type { PerformancePeriod, PerformanceReport, ProfileEventType } from '../interfaces/PerformanceInterface'
import { isPerformancePeriod } from '../config/performanceOptions'
import { toLocalDateKey } from '../utils/availability'
import { buildPerformanceReport } from '../utils/performance'
import { ServiceError } from './errors'
import { requireOwnProvider } from './mocks/authorization'
import { readDatabase, writeDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'
import { getSession } from './session'

/**
 * Estatísticas do perfil público. O registro das interações é anônimo e silencioso:
 * uma falha aqui nunca pode atrapalhar o cliente que está visitando o perfil.
 */

const VIEWED_KEY = 'achei-viewed-profiles'

const EVENT_FIELD = {
  'profile-view': 'views',
  'whatsapp-click': 'whatsappClicks',
  'phone-click': 'phoneClicks',
} as const

/** O próprio prestador abrindo o perfil não conta como visita nem como contato. */
function isOwnProfile(providerId: string): boolean {
  return getSession()?.user.providerId === providerId
}

/** Soma uma interação ao dia de hoje. Nunca rejeita. */
export function recordProfileEvent(providerId: string, type: ProfileEventType): Promise<void> {
  if (isOwnProfile(providerId)) return Promise.resolve()
  return simulateRequest(() => {
    const date = toLocalDateKey(Date.now())
    writeDatabase((db) => {
      if (!db.providers.some((provider) => provider.id === providerId)) return
      let day = db.profileStats.find((item) => item.providerId === providerId && item.date === date)
      if (!day) {
        day = { providerId, date, views: 0, whatsappClicks: 0, phoneClicks: 0 }
        db.profileStats.push(day)
      }
      day[EVENT_FIELD[type]] += 1
    })
  }, 150).catch(() => undefined)
}

/** Registra a visita ao perfil no máximo uma vez por dia em cada sessão do navegador. */
export function recordProfileView(providerId: string): Promise<void> {
  const visitKey = `${providerId}@${toLocalDateKey(Date.now())}`
  let viewed: string[] = []
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(VIEWED_KEY) ?? '[]')
    if (Array.isArray(parsed)) viewed = parsed.filter((item): item is string => typeof item === 'string')
    if (viewed.includes(visitKey)) return Promise.resolve()
    sessionStorage.setItem(VIEWED_KEY, JSON.stringify([...viewed, visitKey].slice(-50)))
  } catch {
    // Sem sessionStorage: conta a visita mesmo assim.
  }
  return recordProfileEvent(providerId, 'profile-view')
}

/** Desempenho do prestador autenticado no período escolhido. */
export function getMyPerformance(period: PerformancePeriod): Promise<PerformanceReport> {
  return simulateRequest(() => {
    if (!isPerformancePeriod(period)) throw new ServiceError('Período inválido.')
    const { providerId } = requireOwnProvider()
    const db = readDatabase()
    return buildPerformanceReport(
      db.profileStats.filter((day) => day.providerId === providerId),
      db.quoteRequests.filter((request) => request.providerId === providerId),
      period,
      Date.now(),
    )
  }, 450)
}
