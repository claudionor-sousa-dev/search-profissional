import type { Payment, PaymentGateway, PaymentWebhookEvent } from '../../interfaces/PaymentInterface'
import { createId } from '../../utils/crypto'
import { addMonths } from '../../utils/date'
import { formatCurrency } from '../../utils/format'
import { hasPaidAccess, hasTrialAccess } from '../../utils/subscription'
import { ServiceError } from '../errors'
import type { MockDatabase } from './database'
import { getSubscription, logSubscriptionEvent, refreshStatus, SYSTEM_ACTOR } from './subscriptionRepository'

/**
 * Gateway de pagamento simulado. Não cobra nada nem recebe dados de cartão:
 * só gera uma referência, como faria o Mercado Pago ou o Stripe ao criar uma cobrança.
 * Integrações reais implementarão o mesmo contrato (PaymentGateway) no backend.
 */
export const mockPaymentGateway: PaymentGateway = {
  id: 'mock',
  createCharge: () => ({ gatewayReference: createId('mock_'), checkoutUrl: null }),
}

/** Gateway em uso. Trocar por um adaptador real quando o backend existir. */
export const activePaymentGateway: PaymentGateway = mockPaymentGateway

/**
 * Processa a notificação (webhook) do gateway. É o ÚNICO ponto que aprova um pagamento:
 * clicar em "Assinar agora" apenas cria uma cobrança pendente.
 * No backend real, a notificação terá a assinatura verificada antes de ser aceita.
 */
export function handlePaymentWebhook(db: MockDatabase, event: PaymentWebhookEvent, now = Date.now()): Payment {
  const payment = db.payments.find(
    (item) => item.gateway === event.gateway && item.gatewayReference === event.gatewayReference,
  )
  if (!payment) throw new ServiceError('Pagamento não encontrado.')
  // Notificações repetidas são ignoradas (o gateway pode reenviar a mesma mais de uma vez).
  if (payment.status !== 'pending') return payment

  const subscription = getSubscription(db, payment.providerId)
  payment.status = event.status
  payment.resolvedAt = event.occurredAt
  if (subscription.pendingPaymentId === payment.id) subscription.pendingPaymentId = null

  if (event.status === 'refused') {
    refreshStatus(subscription, now)
    logSubscriptionEvent(db, payment.providerId, 'payment_refused', 'Pagamento recusado pelo gateway.', SYSTEM_ACTOR, now)
    return payment
  }

  // O novo período começa ao fim do que já está garantido (teste ou mês pago), sem perder dias.
  const coveredUntil = [
    hasPaidAccess(subscription, now) ? subscription.currentPeriodEnd : null,
    hasTrialAccess(subscription, now) ? subscription.trialEndsAt : null,
  ]
    .filter((date): date is string => date !== null)
    .map((date) => new Date(date).getTime())
  const periodStart = new Date(Math.max(now, ...coveredUntil)).toISOString()
  const periodEnd = addMonths(periodStart, 1)

  payment.periodStart = periodStart
  payment.periodEnd = periodEnd
  subscription.startedAt ??= periodStart
  if (!hasPaidAccess(subscription, now)) subscription.currentPeriodStart = periodStart
  subscription.currentPeriodEnd = periodEnd
  subscription.lastPaymentAt = event.occurredAt
  subscription.canceledAt = null
  refreshStatus(subscription, now)
  subscription.updatedAt = new Date(now).toISOString()
  logSubscriptionEvent(
    db,
    payment.providerId,
    'payment_confirmed',
    `Pagamento de ${formatCurrency(payment.amountCents)} confirmado pelo gateway.`,
    SYSTEM_ACTOR,
    now,
  )

  // Com o pagamento confirmado, o perfil volta a ficar disponível para os clientes.
  const provider = db.providers.find((item) => item.id === payment.providerId)
  if (provider && !provider.active) {
    provider.active = true
    provider.updatedAt = new Date(now).toISOString()
  }
  return payment
}
