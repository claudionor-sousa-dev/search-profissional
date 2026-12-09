import { SubscriptionStatus, type Subscription, type SubscriptionAccess } from '../interfaces/SubscriptionInterface'
import { daysUntil } from './date'
import { pluralize } from './text'

/**
 * Regras de acesso da assinatura, sem dependência de React ou de armazenamento.
 * Hoje são usadas pela base simulada e pela interface; quando o backend existir,
 * ele deverá aplicar as mesmas regras e ser a fonte definitiva (o frontend só exibe).
 * Todas as comparações usam data e horário completos.
 */

function isFuture(iso: string | null, now: number): boolean {
  return iso !== null && new Date(iso).getTime() > now
}

/** Há um período pago vigente (assinatura ativa ou cancelada que ainda não venceu). */
export function hasPaidAccess(subscription: Subscription, now = Date.now()): boolean {
  return isFuture(subscription.currentPeriodEnd, now)
}

/** O período gratuito está em andamento. */
export function hasTrialAccess(subscription: Subscription, now = Date.now()): boolean {
  return isFuture(subscription.trialEndsAt, now)
}

/** Apenas quem tem período gratuito válido ou assinatura vigente pode manter o perfil público. */
export function canPublishProfile(subscription: Subscription | undefined, now = Date.now()): boolean {
  if (!subscription) return false
  return hasPaidAccess(subscription, now) || hasTrialAccess(subscription, now)
}

/** Calcula a situação atual a partir das datas registradas. */
export function resolveSubscriptionStatus(subscription: Subscription, now = Date.now()): SubscriptionStatus {
  if (subscription.pendingPaymentId) return SubscriptionStatus.PendingPayment
  if (hasPaidAccess(subscription, now)) {
    return subscription.canceledAt ? SubscriptionStatus.Canceled : SubscriptionStatus.Active
  }
  if (hasTrialAccess(subscription, now)) return SubscriptionStatus.Trial
  if (subscription.trialStartedAt || subscription.currentPeriodEnd) return SubscriptionStatus.Expired
  return SubscriptionStatus.NotStarted
}

export function getSubscriptionAccess(subscription: Subscription, now = Date.now()): SubscriptionAccess {
  const paid = hasPaidAccess(subscription, now)
  const trial = !paid && hasTrialAccess(subscription, now)
  return {
    status: resolveSubscriptionStatus(subscription, now),
    canPublish: paid || trial,
    trialAvailable: subscription.trialStartedAt === null && !paid,
    trialDaysLeft: trial && subscription.trialEndsAt ? daysUntil(subscription.trialEndsAt, now) : null,
    accessEndsAt: paid ? subscription.currentPeriodEnd : trial ? subscription.trialEndsAt : null,
  }
}

/** "Restam 2 dias" / "Resta 1 dia". */
export function formatDaysLeft(days: number): string {
  return `${days === 1 ? 'Resta' : 'Restam'} ${pluralize(days, 'dia', 'dias')}`
}
