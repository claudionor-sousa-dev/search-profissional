import { getPlan } from '../config/subscription'
import type {
  MySubscriptionData,
  Subscription,
  SubscriptionDetail,
  SubscriptionListFilters,
  SubscriptionListItem,
} from '../interfaces/SubscriptionInterface'
import { hasPaidAccess, hasTrialAccess, resolveSubscriptionStatus } from '../utils/subscription'
import { normalizeText } from '../utils/text'
import { ServiceError } from './errors'
import { requireOwnProvider, requireUser } from './mocks/authorization'
import { readDatabase, writeDatabase, type MockDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'
import { findProvider } from './mocks/providerRepository'
import {
  createSubscription,
  extendTrial,
  findSubscription,
  getSubscription,
  logSubscriptionEvent,
  refreshStatus,
  runSubscriptionMaintenance,
} from './mocks/subscriptionRepository'

/**
 * Assinaturas dos prestadores. As regras (período gratuito, vencimento, liberação do perfil)
 * ficam na camada de dados simulada e precisarão ser validadas no servidor quando ele existir:
 * a interface apenas exibe a situação devolvida por estas funções.
 */

const byNewest = (a: { createdAt: string }, b: { createdAt: string }) => b.createdAt.localeCompare(a.createdAt)

function buildData(db: Readonly<MockDatabase>, subscription: Subscription): MySubscriptionData {
  return {
    subscription,
    plan: getPlan(subscription.planId),
    payments: db.payments.filter((payment) => payment.providerId === subscription.providerId).sort(byNewest),
  }
}

/** Assinatura atual (os cadastros sem registro, de versões antigas, são tratados como "teste não iniciado"). */
function readSubscription(providerId: string): Subscription {
  return findSubscription(readDatabase(), providerId) ?? createSubscription(providerId)
}

// ---------------------------------------------------------------------------
// Prestador (somente a própria assinatura)
// ---------------------------------------------------------------------------

export function getMySubscription(): Promise<MySubscriptionData> {
  return simulateRequest(() => {
    const { providerId } = requireOwnProvider()
    runSubscriptionMaintenance()
    return buildData(readDatabase(), readSubscription(providerId))
  })
}

/** Cancela a renovação. O perfil continua público até o fim do período já pago. */
export function cancelMySubscription(): Promise<MySubscriptionData> {
  return simulateRequest(() => {
    const { providerId, actor } = requireOwnProvider()
    return writeDatabase((db) => {
      const subscription = getSubscription(db, providerId)
      if (!hasPaidAccess(subscription) || subscription.canceledAt) {
        throw new ServiceError('Não há uma assinatura ativa para cancelar.')
      }
      subscription.canceledAt = new Date().toISOString()
      refreshStatus(subscription)
      logSubscriptionEvent(db, providerId, 'canceled', 'Renovação cancelada pelo prestador. O acesso vale até o vencimento.', actor)
      return buildData(db, subscription)
    })
  }, 500)
}

/** Desfaz o cancelamento enquanto o período pago ainda vale. */
export function resumeMySubscription(): Promise<MySubscriptionData> {
  return simulateRequest(() => {
    const { providerId, actor } = requireOwnProvider()
    return writeDatabase((db) => {
      const subscription = getSubscription(db, providerId)
      if (!hasPaidAccess(subscription) || !subscription.canceledAt) {
        throw new ServiceError('Não há uma assinatura cancelada para retomar.')
      }
      subscription.canceledAt = null
      refreshStatus(subscription)
      logSubscriptionEvent(db, providerId, 'resumed', 'Renovação mensal retomada pelo prestador.', actor)
      return buildData(db, subscription)
    })
  }, 500)
}

/**
 * SOMENTE DEMONSTRAÇÃO: encerra agora o período gratuito do próprio prestador,
 * para ver o que acontece no vencimento sem esperar os dias passarem.
 */
export function endMyTrialNowForDemo(): Promise<MySubscriptionData> {
  return simulateRequest(() => {
    const { providerId } = requireOwnProvider()
    writeDatabase((db) => {
      const subscription = getSubscription(db, providerId)
      if (!hasTrialAccess(subscription)) throw new ServiceError('Não há período gratuito em andamento.')
      subscription.trialEndsAt = new Date().toISOString()
    })
    runSubscriptionMaintenance()
    return buildData(readDatabase(), readSubscription(providerId))
  }, 400)
}

// ---------------------------------------------------------------------------
// Administrador
// ---------------------------------------------------------------------------

export function listSubscriptions({ query, status }: SubscriptionListFilters): Promise<SubscriptionListItem[]> {
  return simulateRequest(() => {
    requireUser('subscriptions:manage')
    runSubscriptionMaintenance()
    const db = readDatabase()
    const term = normalizeText(query)
    const now = Date.now()

    return db.providers
      .map<SubscriptionListItem>((provider) => {
        const subscription = findSubscription(db, provider.id) ?? createSubscription(provider.id)
        return {
          providerId: provider.id,
          providerName: provider.name,
          providerEmail: provider.email,
          photoUrl: provider.photoUrl,
          profileActive: provider.active,
          status: resolveSubscriptionStatus(subscription, now),
          subscription,
        }
      })
      .filter((item) => status === 'todas' || item.status === status)
      .filter((item) => !term || normalizeText(`${item.providerName} ${item.providerEmail}`).includes(term))
      .sort((a, b) => a.providerName.localeCompare(b.providerName, 'pt-BR'))
  })
}

export function getSubscriptionDetail(providerId: string): Promise<SubscriptionDetail> {
  return simulateRequest(() => {
    requireUser('subscriptions:manage')
    runSubscriptionMaintenance()
    findProvider(readDatabase(), providerId)
    const subscription = readSubscription(providerId)
    const db = readDatabase()
    return {
      ...buildData(db, subscription),
      events: db.subscriptionEvents.filter((event) => event.providerId === providerId).sort(byNewest),
    }
  })
}

/** Concede dias gratuitos extras, registrando quem concedeu e o motivo. */
export function grantExtraTrialDays(providerId: string, days: number, reason: string): Promise<SubscriptionDetail> {
  return simulateRequest(() => {
    const admin = requireUser('subscriptions:manage')
    if (!Number.isInteger(days) || days < 1 || days > 90) throw new ServiceError('Informe entre 1 e 90 dias.')
    if (reason.trim().length < 5) throw new ServiceError('Descreva o motivo da concessão.')

    writeDatabase((db) => {
      findProvider(db, providerId)
      extendTrial(db, providerId, days, reason.trim(), { id: admin.id, name: admin.name })
    })
    const db = readDatabase()
    const subscription = readSubscription(providerId)
    return {
      ...buildData(db, subscription),
      events: db.subscriptionEvents.filter((event) => event.providerId === providerId).sort(byNewest),
    }
  }, 500)
}
