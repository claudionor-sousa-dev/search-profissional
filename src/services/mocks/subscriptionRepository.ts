import { getPlan, PROFESSIONAL_PLAN, TRIAL_DAYS } from '../../config/subscription'
import {
  SubscriptionStatus,
  type Subscription,
  type SubscriptionEvent,
  type SubscriptionEventType,
  type SubscriptionStats,
} from '../../interfaces/SubscriptionInterface'
import { createId } from '../../utils/crypto'
import { addDays } from '../../utils/date'
import { canPublishProfile, hasPaidAccess, hasTrialAccess, resolveSubscriptionStatus } from '../../utils/subscription'
import { ServiceError } from '../errors'
import { readDatabase, writeDatabase, type MockDatabase } from './database'

/**
 * Regras de assinatura da base simulada. Representam o que o backend fará:
 * no produto real, estas validações acontecem no servidor (o frontend não é confiável)
 * e o vencimento é tratado por uma rotina agendada, não pelo navegador.
 */

export interface SubscriptionActor {
  id: string | null
  name: string
}

export const SYSTEM_ACTOR: SubscriptionActor = { id: null, name: 'Sistema' }

export function createSubscription(providerId: string, now = Date.now()): Subscription {
  return {
    providerId,
    planId: PROFESSIONAL_PLAN.id,
    status: SubscriptionStatus.NotStarted,
    trialStartedAt: null,
    trialEndsAt: null,
    startedAt: null,
    currentPeriodStart: null,
    currentPeriodEnd: null,
    lastPaymentAt: null,
    canceledAt: null,
    pendingPaymentId: null,
    updatedAt: new Date(now).toISOString(),
  }
}

/** Assinatura do prestador (criada na hora se ainda não existir, para cadastros antigos). */
export function getSubscription(db: MockDatabase, providerId: string): Subscription {
  let subscription = db.subscriptions.find((item) => item.providerId === providerId)
  if (!subscription) {
    subscription = createSubscription(providerId)
    db.subscriptions.push(subscription)
  }
  return subscription
}

export function findSubscription(db: Readonly<MockDatabase>, providerId: string): Subscription | undefined {
  return db.subscriptions.find((item) => item.providerId === providerId)
}

export function logSubscriptionEvent(
  db: MockDatabase,
  providerId: string,
  type: SubscriptionEventType,
  description: string,
  actor: SubscriptionActor,
  now = Date.now(),
): SubscriptionEvent {
  const event: SubscriptionEvent = {
    id: createId('e-'),
    providerId,
    type,
    description,
    actorId: actor.id,
    actorName: actor.name,
    createdAt: new Date(now).toISOString(),
  }
  db.subscriptionEvents.push(event)
  return event
}

/** Recalcula a situação guardada; devolve `true` se mudou. */
export function refreshStatus(subscription: Subscription, now = Date.now()): boolean {
  const status = resolveSubscriptionStatus(subscription, now)
  if (status === subscription.status) return false
  subscription.status = status
  subscription.updatedAt = new Date(now).toISOString()
  return true
}

/**
 * Chamado antes de ativar um perfil. Na primeira ativação, inicia o período gratuito
 * (uma única vez por conta). Sem teste válido nem assinatura vigente, a ativação é recusada.
 */
export function prepareActivation(db: MockDatabase, providerId: string, actor: SubscriptionActor, now = Date.now()) {
  const subscription = getSubscription(db, providerId)
  if (canPublishProfile(subscription, now)) return

  if (subscription.trialStartedAt === null) {
    subscription.trialStartedAt = new Date(now).toISOString()
    subscription.trialEndsAt = addDays(now, TRIAL_DAYS)
    refreshStatus(subscription, now)
    logSubscriptionEvent(
      db,
      providerId,
      'trial_started',
      `Período gratuito de ${TRIAL_DAYS} dias iniciado na ativação do perfil.`,
      actor,
      now,
    )
    return
  }

  throw new ServiceError(
    subscription.startedAt
      ? 'A assinatura está vencida. Renove o Plano Profissional para ativar o perfil novamente.'
      : 'O período gratuito já foi utilizado. Assine o Plano Profissional para ativar o perfil novamente.',
  )
}

/** Concede dias gratuitos extras (ação administrativa registrada no histórico). */
export function extendTrial(
  db: MockDatabase,
  providerId: string,
  days: number,
  reason: string,
  actor: SubscriptionActor,
  now = Date.now(),
): Subscription {
  const subscription = getSubscription(db, providerId)
  if (subscription.trialStartedAt === null) {
    throw new ServiceError('O período gratuito deste prestador ainda não começou: ele inicia quando o perfil é ativado.')
  }
  // Soma a partir do fim atual, se o teste ainda estiver valendo; senão, a partir de agora.
  const base = hasTrialAccess(subscription, now) && subscription.trialEndsAt ? subscription.trialEndsAt : now
  subscription.trialEndsAt = addDays(base, days)
  refreshStatus(subscription, now)
  subscription.updatedAt = new Date(now).toISOString()
  logSubscriptionEvent(
    db,
    providerId,
    'trial_extended',
    `${days === 1 ? '1 dia gratuito concedido' : `${days} dias gratuitos concedidos`}. Motivo: ${reason}`,
    actor,
    now,
  )
  return subscription
}

/** Indica se alguma assinatura precisa ser atualizada (situação desatualizada ou perfil público sem acesso). */
function needsMaintenance(db: Readonly<MockDatabase>, now: number): boolean {
  return (
    db.subscriptions.some((subscription) => resolveSubscriptionStatus(subscription, now) !== subscription.status) ||
    db.providers.some((provider) => provider.active && !canPublishProfile(findSubscription(db, provider.id), now))
  )
}

/**
 * Simula a rotina agendada do backend: atualiza situações vencidas e desativa
 * automaticamente perfis sem teste válido nem assinatura. Nenhum dado é excluído.
 */
export function runSubscriptionMaintenance(now = Date.now()) {
  if (!needsMaintenance(readDatabase(), now)) return
  writeDatabase((db) => {
    for (const subscription of db.subscriptions) refreshStatus(subscription, now)
    for (const provider of db.providers) {
      if (!provider.active || canPublishProfile(findSubscription(db, provider.id), now)) continue
      const subscription = getSubscription(db, provider.id)
      provider.active = false
      provider.updatedAt = new Date(now).toISOString()
      logSubscriptionEvent(
        db,
        provider.id,
        'expired',
        subscription.startedAt
          ? 'Assinatura vencida sem renovação. Perfil desativado automaticamente.'
          : 'Período gratuito encerrado sem assinatura. Perfil desativado automaticamente.',
        SYSTEM_ACTOR,
        now,
      )
    }
  })
}

/** Indicadores de assinaturas para o dashboard administrativo. */
export function computeSubscriptionStats(db: Readonly<MockDatabase>, now = Date.now()): SubscriptionStats {
  const statuses = db.subscriptions.map((subscription) => resolveSubscriptionStatus(subscription, now))
  const count = (status: SubscriptionStatus) => statuses.filter((item) => item === status).length
  // Receita recorrente: só assinaturas ativas que serão renovadas (as canceladas não entram).
  const renewing = db.subscriptions.filter(
    (subscription) => hasPaidAccess(subscription, now) && !subscription.canceledAt,
  )
  return {
    activeSubscriptions: count(SubscriptionStatus.Active) + count(SubscriptionStatus.Canceled),
    trialProviders: count(SubscriptionStatus.Trial),
    expiredSubscriptions: count(SubscriptionStatus.Expired),
    pendingPayments: count(SubscriptionStatus.PendingPayment),
    monthlyRecurringRevenueCents: renewing.reduce((total, subscription) => total + getPlan(subscription.planId).priceCents, 0),
  }
}
