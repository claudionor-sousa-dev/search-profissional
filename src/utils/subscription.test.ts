import { describe, expect, it } from 'vitest'
import { TRIAL_DAYS } from '../config/subscription'
import { SubscriptionStatus, type Subscription } from '../interfaces/SubscriptionInterface'
import { addDays } from './date'
import { canPublishProfile, formatDaysLeft, getSubscriptionAccess, resolveSubscriptionStatus } from './subscription'

const NOW = new Date('2026-03-10T12:00:00.000Z').getTime()
const HOUR = 1 / 24

function buildSubscription(overrides: Partial<Subscription> = {}): Subscription {
  return {
    providerId: 'p-teste',
    planId: 'profissional-mensal',
    status: SubscriptionStatus.NotStarted,
    trialStartedAt: null,
    trialEndsAt: null,
    startedAt: null,
    currentPeriodStart: null,
    currentPeriodEnd: null,
    lastPaymentAt: null,
    canceledAt: null,
    pendingPaymentId: null,
    updatedAt: new Date(NOW).toISOString(),
    ...overrides,
  }
}

/** Período gratuito iniciado `daysAgo` dias antes de NOW, com a duração padrão. */
function trialStarted(daysAgo: number): Partial<Subscription> {
  const startedAt = addDays(NOW, -daysAgo)
  return { trialStartedAt: startedAt, trialEndsAt: addDays(startedAt, TRIAL_DAYS) }
}

describe('período gratuito', () => {
  it('dura três dias a partir da ativação', () => {
    expect(TRIAL_DAYS).toBe(3)
    const subscription = buildSubscription(trialStarted(0))
    const access = getSubscriptionAccess(subscription, NOW)

    expect(access.status).toBe(SubscriptionStatus.Trial)
    expect(access.trialDaysLeft).toBe(3)
    expect(access.accessEndsAt).toBe(new Date(NOW + 3 * 24 * 60 * 60 * 1000).toISOString())
    expect(access.canPublish).toBe(true)
  })

  it('arredonda os dias restantes para cima', () => {
    expect(getSubscriptionAccess(buildSubscription(trialStarted(1.1)), NOW).trialDaysLeft).toBe(2)
    expect(getSubscriptionAccess(buildSubscription(trialStarted(2.9)), NOW).trialDaysLeft).toBe(1)
  })

  it('continua válido até o último instante e expira no horário exato', () => {
    const subscription = buildSubscription(trialStarted(3 - HOUR))
    expect(canPublishProfile(subscription, NOW)).toBe(true)

    const endsAt = new Date(subscription.trialEndsAt ?? '').getTime()
    expect(canPublishProfile(subscription, endsAt - 1)).toBe(true)
    expect(canPublishProfile(subscription, endsAt)).toBe(false)
  })

  it('é identificado como expirado depois do prazo, sem poder ser iniciado de novo', () => {
    const access = getSubscriptionAccess(buildSubscription(trialStarted(4)), NOW)
    expect(access.status).toBe(SubscriptionStatus.Expired)
    expect(access.canPublish).toBe(false)
    expect(access.trialAvailable).toBe(false)
    expect(access.trialDaysLeft).toBeNull()
  })

  it('fica disponível enquanto o perfil nunca foi ativado', () => {
    const access = getSubscriptionAccess(buildSubscription(), NOW)
    expect(access.status).toBe(SubscriptionStatus.NotStarted)
    expect(access.trialAvailable).toBe(true)
    expect(access.canPublish).toBe(false)
  })
})

describe('assinatura paga', () => {
  const paid = (periodEndsInDays: number, extra: Partial<Subscription> = {}) =>
    buildSubscription({
      ...trialStarted(40),
      startedAt: addDays(NOW, -37),
      currentPeriodStart: addDays(NOW, periodEndsInDays - 30),
      currentPeriodEnd: addDays(NOW, periodEndsInDays),
      ...extra,
    })

  it('é ativa enquanto o período pago vale', () => {
    const access = getSubscriptionAccess(paid(10), NOW)
    expect(access.status).toBe(SubscriptionStatus.Active)
    expect(access.canPublish).toBe(true)
    expect(access.accessEndsAt).toBe(addDays(NOW, 10))
  })

  it('cancelada continua publicando até o vencimento', () => {
    const subscription = paid(10, { canceledAt: addDays(NOW, -1) })
    expect(resolveSubscriptionStatus(subscription, NOW)).toBe(SubscriptionStatus.Canceled)
    expect(canPublishProfile(subscription, NOW)).toBe(true)
  })

  it('vence quando o período pago termina sem renovação', () => {
    const subscription = paid(-1)
    expect(resolveSubscriptionStatus(subscription, NOW)).toBe(SubscriptionStatus.Expired)
    expect(canPublishProfile(subscription, NOW)).toBe(false)
  })

  it('pagamento em análise não libera a divulgação por si só', () => {
    const subscription = buildSubscription({ ...trialStarted(5), pendingPaymentId: 'pay-1' })
    expect(resolveSubscriptionStatus(subscription, NOW)).toBe(SubscriptionStatus.PendingPayment)
    expect(canPublishProfile(subscription, NOW)).toBe(false)
  })
})

describe('canPublishProfile', () => {
  it('recusa prestador sem assinatura registrada', () => {
    expect(canPublishProfile(undefined, NOW)).toBe(false)
  })
})

describe('formatDaysLeft', () => {
  it('usa singular e plural', () => {
    expect(formatDaysLeft(1)).toBe('Resta 1 dia')
    expect(formatDaysLeft(3)).toBe('Restam 3 dias')
  })
})
