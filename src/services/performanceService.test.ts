import { describe, expect, it } from 'vitest'
import { signIn } from '../test/test-utils'
import { toLocalDateKey } from '../utils/availability'
import { readDatabase } from './mocks/database'
import { DEMO_PROVIDER_ID } from './mocks/demoAccounts'
import { getMyPerformance, recordProfileEvent, recordProfileView } from './performanceService'

const OTHER_PROVIDER_ID = 'p-02'

const todayOf = (providerId: string) =>
  readDatabase().profileStats.find((day) => day.providerId === providerId && day.date === toLocalDateKey(Date.now()))

describe('performanceService', () => {
  it('soma cliques no WhatsApp e no telefone ao dia de hoje', async () => {
    await recordProfileEvent(OTHER_PROVIDER_ID, 'whatsapp-click')
    await recordProfileEvent(OTHER_PROVIDER_ID, 'whatsapp-click')
    await recordProfileEvent(OTHER_PROVIDER_ID, 'phone-click')

    expect(todayOf(OTHER_PROVIDER_ID)).toMatchObject({ views: 0, whatsappClicks: 2, phoneClicks: 1 })
  })

  it('conta a visita ao perfil uma única vez por dia na mesma sessão', async () => {
    await recordProfileView(OTHER_PROVIDER_ID)
    await recordProfileView(OTHER_PROVIDER_ID)

    expect(todayOf(OTHER_PROVIDER_ID)?.views).toBe(1)
  })

  it('ignora as interações do próprio prestador com o perfil dele', async () => {
    await signIn('provider')
    const before = todayOf(DEMO_PROVIDER_ID)?.views ?? 0

    await recordProfileView(DEMO_PROVIDER_ID)
    await recordProfileEvent(DEMO_PROVIDER_ID, 'whatsapp-click')

    expect(todayOf(DEMO_PROVIDER_ID)?.views ?? 0).toBe(before)
  })

  it('não falha ao registrar interação de um perfil inexistente', async () => {
    await expect(recordProfileEvent('p-inexistente', 'profile-view')).resolves.toBeUndefined()
    expect(readDatabase().profileStats.some((day) => day.providerId === 'p-inexistente')).toBe(false)
  })

  it('exige login para consultar o desempenho', async () => {
    await expect(getMyPerformance(30)).rejects.toThrow()
  })

  it('devolve os indicadores do prestador autenticado no período', async () => {
    await signIn('provider')
    const report = await getMyPerformance(7)

    const week = readDatabase().profileStats.filter(
      (day) => day.providerId === DEMO_PROVIDER_ID && day.date >= report.startDate && day.date <= report.endDate,
    )
    expect(report.series).toHaveLength(7)
    expect(report.totals.views).toBe(week.reduce((sum, day) => sum + day.views, 0))
    expect(report.totals.views).toBeGreaterThan(0)
  })
})
