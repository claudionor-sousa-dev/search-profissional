import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_SEARCH_FILTERS } from '../../config/searchOptions'
import { TRIAL_DAYS } from '../../config/subscription'
import { SubscriptionStatus } from '../../interfaces/SubscriptionInterface'
import { signIn } from '../../test/test-utils'
import { addDays } from '../../utils/date'
import { setProviderActive } from '../adminProviderService'
import { ServiceError } from '../errors'
import { getProfessionalBySlug, searchProfessionals } from '../professionalService'
import { getMyProviderAccount } from '../providerAccountService'
import { getMySubscription } from '../subscriptionService'
import { readDatabase, resetDatabase, writeDatabase } from './database'
import { DEMO_PROVIDER_ID } from './demoAccounts'
import { findSubscription } from './subscriptionRepository'

const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS
const NOW = new Date('2026-05-04T10:00:00.000Z')

// Cenários da base de demonstração (ver seedSubscriptions.ts).
const NOT_STARTED_ID = 'p-13'
const TRIAL_EXPIRED_ID = 'p-07'
const PAID_EXPIRED_ID = 'p-10'

const subscriptionOf = (providerId: string) => findSubscription(readDatabase(), providerId)
const providerOf = (providerId: string) => readDatabase().providers.find((provider) => provider.id === providerId)

beforeEach(() => {
  // Só o relógio é simulado: as requisições continuam assíncronas.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
  // Os cenários de demonstração são gerados em relação à data atual (agora, a simulada).
  resetDatabase()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('início do período gratuito', () => {
  beforeEach(async () => {
    await signIn('admin')
  })

  it('começa na primeira ativação do perfil e dura três dias', async () => {
    expect(subscriptionOf(NOT_STARTED_ID)?.trialStartedAt).toBeNull()

    await setProviderActive(NOT_STARTED_ID, true)

    const subscription = subscriptionOf(NOT_STARTED_ID)
    expect(subscription?.status).toBe(SubscriptionStatus.Trial)
    expect(subscription?.trialStartedAt).toBe(NOW.toISOString())
    expect(subscription?.trialEndsAt).toBe(new Date(NOW.getTime() + TRIAL_DAYS * DAY_MS).toISOString())
    expect(readDatabase().subscriptionEvents.some((event) => event.providerId === NOT_STARTED_ID && event.type === 'trial_started')).toBe(true)
  })

  it('é concedido uma única vez: desativar e reativar não reinicia a contagem', async () => {
    await setProviderActive(NOT_STARTED_ID, true)
    const firstEnd = subscriptionOf(NOT_STARTED_ID)?.trialEndsAt

    // Algumas horas depois (dentro da validade da sessão simulada, de 12 horas).
    vi.setSystemTime(NOW.getTime() + 6 * HOUR_MS)
    await setProviderActive(NOT_STARTED_ID, false)
    await setProviderActive(NOT_STARTED_ID, true)

    expect(subscriptionOf(NOT_STARTED_ID)?.trialEndsAt).toBe(firstEnd)
  })

  it('recusa a ativação quando o período gratuito já foi usado', async () => {
    await expect(setProviderActive(TRIAL_EXPIRED_ID, true)).rejects.toThrow(
      'O período gratuito já foi utilizado. Assine o Plano Profissional para ativar o perfil novamente.',
    )
    expect(providerOf(TRIAL_EXPIRED_ID)?.active).toBe(false)
  })

  it('recusa a ativação quando a assinatura paga venceu', async () => {
    await expect(setProviderActive(PAID_EXPIRED_ID, true)).rejects.toBeInstanceOf(ServiceError)
    await expect(setProviderActive(PAID_EXPIRED_ID, true)).rejects.toThrow('A assinatura está vencida.')
  })
})

describe('vencimento do período gratuito', () => {
  function expireDemoTrialAt(endsAt: string) {
    writeDatabase((db) => {
      const subscription = db.subscriptions.find((item) => item.providerId === DEMO_PROVIDER_ID)
      if (subscription) subscription.trialEndsAt = endsAt
    })
  }

  it('bloqueia a divulgação pública depois do horário de término', async () => {
    const demo = providerOf(DEMO_PROVIDER_ID)
    expireDemoTrialAt(addDays(NOW.getTime(), 1))
    expect(await getProfessionalBySlug(demo?.slug ?? '')).not.toBeNull()

    vi.setSystemTime(NOW.getTime() + DAY_MS)

    expect(await getProfessionalBySlug(demo?.slug ?? '')).toBeNull()
    const results = await searchProfessionals(EMPTY_SEARCH_FILTERS)
    expect(results.some((professional) => professional.id === DEMO_PROVIDER_ID)).toBe(false)
  })

  it('desativa o perfil automaticamente, registra o motivo e preserva os dados do prestador', async () => {
    const before = structuredClone(providerOf(DEMO_PROVIDER_ID))
    // Terminou há uma hora.
    expireDemoTrialAt(addDays(NOW.getTime(), -1 / 24))

    await signIn('provider')
    const account = await getMyProviderAccount()
    const { subscription } = await getMySubscription()

    expect(account.active).toBe(false)
    expect(subscription.status).toBe(SubscriptionStatus.Expired)
    expect(account).toMatchObject({
      name: before?.name,
      about: before?.about,
      services: before?.services,
      gallery: before?.gallery,
      phone: before?.phone,
      whatsapp: before?.whatsapp,
    })
    const expiredEvent = readDatabase().subscriptionEvents.find(
      (event) => event.providerId === DEMO_PROVIDER_ID && event.type === 'expired',
    )
    expect(expiredEvent?.description).toBe('Período gratuito encerrado sem assinatura. Perfil desativado automaticamente.')
  })
})

describe('assinatura ativa', () => {
  it('mantém o perfil público enquanto o período pago vale', async () => {
    const paid = readDatabase().subscriptions.find((item) => item.status === SubscriptionStatus.Active)
    const provider = providerOf(paid?.providerId ?? '')
    expect(provider?.active).toBe(true)
    expect(await getProfessionalBySlug(provider?.slug ?? '')).not.toBeNull()
  })
})
