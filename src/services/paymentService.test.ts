import { beforeEach, describe, expect, it } from 'vitest'
import { SubscriptionStatus } from '../interfaces/SubscriptionInterface'
import { signIn } from '../test/test-utils'
import { addMonths } from '../utils/date'
import { readDatabase, writeDatabase } from './mocks/database'
import { DEMO_PROVIDER_ID } from './mocks/demoAccounts'
import { simulateGatewayNotificationForDemo, startSubscriptionCheckout } from './paymentService'
import { getMySubscription } from './subscriptionService'

const demoProvider = () => readDatabase().providers.find((provider) => provider.id === DEMO_PROVIDER_ID)
const demoEvents = () => readDatabase().subscriptionEvents.filter((event) => event.providerId === DEMO_PROVIDER_ID)

function expireDemoTrial() {
  writeDatabase((db) => {
    const subscription = db.subscriptions.find((item) => item.providerId === DEMO_PROVIDER_ID)
    if (subscription) subscription.trialEndsAt = new Date(Date.now() - 60_000).toISOString()
  })
}

beforeEach(async () => {
  await signIn('provider')
})

describe('assinatura do Plano Profissional', () => {
  it('iniciar a assinatura só cria uma cobrança pendente: nada é liberado sem a confirmação do gateway', async () => {
    expireDemoTrial()

    const checkout = await startSubscriptionCheckout()

    expect(checkout.status).toBe('pending')
    const { subscription, payments } = await getMySubscription()
    expect(subscription.status).toBe(SubscriptionStatus.PendingPayment)
    expect(subscription.currentPeriodEnd).toBeNull()
    expect(payments[0]).toMatchObject({ id: checkout.paymentId, status: 'pending', amountCents: 1999 })
    expect(demoProvider()?.active).toBe(false)
  })

  it('não cria uma segunda cobrança enquanto a primeira aguarda confirmação', async () => {
    expireDemoTrial()
    await startSubscriptionCheckout()

    await expect(startSubscriptionCheckout()).rejects.toThrow('Já existe um pagamento aguardando confirmação.')
  })

  it('com a confirmação do gateway, ativa a assinatura por um mês e reativa o perfil', async () => {
    expireDemoTrial()
    const { paymentId } = await startSubscriptionCheckout()

    const payment = await simulateGatewayNotificationForDemo(paymentId, 'approved')

    const { subscription } = await getMySubscription()
    expect(subscription.status).toBe(SubscriptionStatus.Active)
    expect(subscription.currentPeriodEnd).toBe(addMonths(payment.periodStart ?? '', 1))
    expect(demoProvider()?.active).toBe(true)
  })

  it('ignora notificações repetidas do gateway', async () => {
    expireDemoTrial()
    const { paymentId } = await startSubscriptionCheckout()
    await simulateGatewayNotificationForDemo(paymentId, 'approved')
    const eventsAfterFirst = demoEvents().length
    const periodEnd = (await getMySubscription()).subscription.currentPeriodEnd

    await simulateGatewayNotificationForDemo(paymentId, 'approved')

    expect(demoEvents()).toHaveLength(eventsAfterFirst)
    expect((await getMySubscription()).subscription.currentPeriodEnd).toBe(periodEnd)
  })

  it('pagamento recusado mantém a assinatura vencida e o perfil oculto', async () => {
    expireDemoTrial()
    const { paymentId } = await startSubscriptionCheckout()

    await simulateGatewayNotificationForDemo(paymentId, 'refused')

    const { subscription } = await getMySubscription()
    expect(subscription.status).toBe(SubscriptionStatus.Expired)
    expect(subscription.pendingPaymentId).toBeNull()
    expect(demoProvider()?.active).toBe(false)
  })

  it('assinando durante o teste, o período pago começa quando o teste termina (sem perder dias)', async () => {
    const trialEndsAt = (await getMySubscription()).subscription.trialEndsAt
    const { paymentId } = await startSubscriptionCheckout()

    const payment = await simulateGatewayNotificationForDemo(paymentId, 'approved')

    expect(payment.periodStart).toBe(trialEndsAt)
    expect(payment.periodEnd).toBe(addMonths(trialEndsAt ?? '', 1))
  })
})
