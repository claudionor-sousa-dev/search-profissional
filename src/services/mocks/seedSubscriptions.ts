import { PROFESSIONAL_PLAN, TRIAL_DAYS } from '../../config/subscription'
import type { Payment } from '../../interfaces/PaymentInterface'
import type { ProviderAccount } from '../../interfaces/ProviderAccountInterface'
import { SubscriptionStatus, type Subscription, type SubscriptionEvent } from '../../interfaces/SubscriptionInterface'
import { addDays, addMonths } from '../../utils/date'
import { resolveSubscriptionStatus } from '../../utils/subscription'

/** Situações de exemplo, para o painel e o dashboard terem todos os casos. */
type SeedScenario =
  /** Ativou o perfil `startedDaysAgo` dias atrás (frações = horas). */
  | { kind: 'trial'; startedDaysAgo: number; pendingPayment?: boolean }
  /** Teste encerrado sem contratação. */
  | { kind: 'trial-expired' }
  /** Nunca ativou o perfil. */
  | { kind: 'not-started' }
  /** Assinante: pagou após o teste e renovou todo mês (até `months`, se informado). */
  | { kind: 'paid'; months?: number; canceledDaysAgo?: number }

const SCENARIOS: Record<string, SeedScenario> = {
  'p-01': { kind: 'trial', startedDaysAgo: 1.1 }, // conta de demonstração: 2 dias restantes
  'p-05': { kind: 'paid', canceledDaysAgo: 5 },
  'p-07': { kind: 'trial-expired' },
  'p-10': { kind: 'paid', months: 1 }, // não renovou: assinatura vencida
  'p-13': { kind: 'not-started' },
  'p-15': { kind: 'trial', startedDaysAgo: 1.25, pendingPayment: true },
  'p-16': { kind: 'trial', startedDaysAgo: 2.1 }, // último dia do teste
}

type SeedActor = Pick<SubscriptionEvent, 'actorId' | 'actorName'>

const SYSTEM: SeedActor = { actorId: null, actorName: 'Sistema' }

interface SeedResult {
  subscriptions: Subscription[]
  payments: Payment[]
  subscriptionEvents: SubscriptionEvent[]
}

function emptySubscription(providerId: string, at: string): Subscription {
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
    updatedAt: at,
  }
}

/** Assinaturas, pagamentos e eventos fictícios, coerentes com a data de cadastro de cada prestador. */
export function seedSubscriptions(providers: ProviderAccount[], now: number): SeedResult {
  const result: SeedResult = { subscriptions: [], payments: [], subscriptionEvents: [] }
  const nowIso = new Date(now).toISOString()

  function addEvent(providerId: string, type: SubscriptionEvent['type'], description: string, createdAt: string, actor: SeedActor = SYSTEM) {
    result.subscriptionEvents.push({ id: `e-${providerId}-${result.subscriptionEvents.length}`, providerId, type, description, createdAt, ...actor })
  }

  for (const provider of providers) {
    const scenario = SCENARIOS[provider.id] ?? { kind: 'paid' }
    const subscription = emptySubscription(provider.id, provider.createdAt)
    const owner = { actorId: provider.userId, actorName: provider.name }

    if (scenario.kind !== 'not-started') {
      // O teste começa quando o perfil é ativado: aqui, um dia depois do cadastro (ou na data do cenário).
      const trialStart = scenario.kind === 'trial' ? addDays(now, -scenario.startedDaysAgo) : addDays(provider.createdAt, 1)
      subscription.trialStartedAt = trialStart
      subscription.trialEndsAt = addDays(trialStart, TRIAL_DAYS)
      addEvent(provider.id, 'trial_started', `Período gratuito de ${TRIAL_DAYS} dias iniciado na ativação do perfil.`, trialStart, owner)
    }

    if (scenario.kind === 'trial' && scenario.pendingPayment) {
      const createdAt = addDays(now, -2 / 24)
      const payment: Payment = {
        id: `pay-${provider.id}-pending`,
        providerId: provider.id,
        planId: PROFESSIONAL_PLAN.id,
        amountCents: PROFESSIONAL_PLAN.priceCents,
        status: 'pending',
        gateway: 'mock',
        gatewayReference: `mock_${provider.id}_pending`,
        createdAt,
        resolvedAt: null,
        periodStart: null,
        periodEnd: null,
      }
      result.payments.push(payment)
      subscription.pendingPaymentId = payment.id
      addEvent(provider.id, 'checkout_started', 'Assinatura solicitada. Aguardando confirmação do pagamento.', createdAt, owner)
    }

    if (scenario.kind === 'trial-expired' && subscription.trialEndsAt) {
      addEvent(provider.id, 'expired', 'Período gratuito encerrado sem assinatura. Perfil desativado.', subscription.trialEndsAt)
    }

    if (scenario.kind === 'paid' && subscription.trialEndsAt) {
      let periodStart = subscription.trialEndsAt
      for (let month = 0; new Date(periodStart).getTime() <= now; month++) {
        if (scenario.months !== undefined && month >= scenario.months) break
        const periodEnd = addMonths(periodStart, 1)
        result.payments.push({
          id: `pay-${provider.id}-${month + 1}`,
          providerId: provider.id,
          planId: PROFESSIONAL_PLAN.id,
          amountCents: PROFESSIONAL_PLAN.priceCents,
          status: 'approved',
          gateway: 'mock',
          gatewayReference: `mock_${provider.id}_${month + 1}`,
          createdAt: periodStart,
          resolvedAt: periodStart,
          periodStart,
          periodEnd,
        })
        addEvent(provider.id, 'payment_confirmed', `Pagamento de ${month === 0 ? 'adesão' : 'renovação'} confirmado pelo gateway.`, periodStart)
        subscription.startedAt ??= periodStart
        subscription.currentPeriodStart = periodStart
        subscription.currentPeriodEnd = periodEnd
        subscription.lastPaymentAt = periodStart
        periodStart = periodEnd
      }
      if (scenario.canceledDaysAgo !== undefined) {
        subscription.canceledAt = addDays(now, -scenario.canceledDaysAgo)
        addEvent(provider.id, 'canceled', 'Renovação cancelada pelo prestador. O acesso vale até o vencimento.', subscription.canceledAt, owner)
      }
      if (subscription.currentPeriodEnd && new Date(subscription.currentPeriodEnd).getTime() <= now) {
        addEvent(provider.id, 'expired', 'Assinatura vencida sem renovação. Perfil desativado.', subscription.currentPeriodEnd)
      }
    }

    subscription.status = resolveSubscriptionStatus(subscription, now)
    subscription.updatedAt = nowIso
    result.subscriptions.push(subscription)
  }

  return result
}
