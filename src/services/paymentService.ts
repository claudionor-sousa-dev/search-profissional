import { getPlan } from '../config/subscription'
import type { CheckoutSession, Payment, PaymentStatus } from '../interfaces/PaymentInterface'
import { createId } from '../utils/crypto'
import { hasPaidAccess } from '../utils/subscription'
import { ServiceError } from './errors'
import { requireOwnProvider } from './mocks/authorization'
import { writeDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'
import { activePaymentGateway, handlePaymentWebhook } from './mocks/mockPaymentGateway'
import { getSubscription, logSubscriptionEvent, refreshStatus, runSubscriptionMaintenance } from './mocks/subscriptionRepository'

/**
 * Pagamentos da assinatura. A interface só conhece estas funções; o gateway
 * (hoje simulado, no futuro Mercado Pago ou Stripe) fica atrás delas, no "backend".
 *
 * Regras importantes:
 * - iniciar a assinatura NÃO aprova o pagamento: apenas cria uma cobrança pendente;
 * - a aprovação vem somente da notificação do gateway (webhook), tratada no servidor;
 * - nenhum dado de cartão passa pelo frontend (o pagamento é feito na página do gateway).
 */

/** Cria a cobrança da assinatura e devolve a sessão de pagamento (pendente). */
export function startSubscriptionCheckout(): Promise<CheckoutSession> {
  return simulateRequest(() => {
    const { providerId, actor } = requireOwnProvider()
    runSubscriptionMaintenance()

    return writeDatabase((db) => {
      const subscription = getSubscription(db, providerId)
      if (subscription.pendingPaymentId) {
        throw new ServiceError('Já existe um pagamento aguardando confirmação.')
      }
      if (hasPaidAccess(subscription)) {
        throw new ServiceError('Sua assinatura já está ativa.')
      }

      const plan = getPlan(subscription.planId)
      const charge = activePaymentGateway.createCharge({
        providerId,
        planId: plan.id,
        amountCents: plan.priceCents,
        description: `${plan.name} — mensal`,
      })
      const payment: Payment = {
        id: createId('pay-'),
        providerId,
        planId: plan.id,
        amountCents: plan.priceCents,
        status: 'pending',
        gateway: activePaymentGateway.id,
        gatewayReference: charge.gatewayReference,
        createdAt: new Date().toISOString(),
        resolvedAt: null,
        periodStart: null,
        periodEnd: null,
      }
      db.payments.push(payment)
      subscription.pendingPaymentId = payment.id
      refreshStatus(subscription)
      logSubscriptionEvent(db, providerId, 'checkout_started', 'Assinatura solicitada. Aguardando confirmação do pagamento.', actor)

      return { paymentId: payment.id, status: 'pending', checkoutUrl: charge.checkoutUrl } satisfies CheckoutSession
    })
  }, 700)
}

/**
 * SOMENTE DEMONSTRAÇÃO: imita a notificação que o gateway enviaria ao backend.
 * No produto real, esta função não existe no frontend.
 */
export function simulateGatewayNotificationForDemo(
  paymentId: string,
  status: Exclude<PaymentStatus, 'pending'>,
): Promise<Payment> {
  return simulateRequest(() => {
    const { providerId } = requireOwnProvider()
    return writeDatabase((db) => {
      const payment = db.payments.find((item) => item.id === paymentId && item.providerId === providerId)
      if (!payment) throw new ServiceError('Pagamento não encontrado.')
      return handlePaymentWebhook(db, {
        gateway: payment.gateway,
        gatewayReference: payment.gatewayReference,
        status,
        occurredAt: new Date().toISOString(),
      })
    })
  }, 800)
}
