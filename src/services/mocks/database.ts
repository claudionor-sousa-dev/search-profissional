import type { Category } from '../../interfaces/CategoryInterface'
import type { PlatformSettings } from '../../interfaces/PlatformInterface'
import type { ProviderAccount } from '../../interfaces/ProviderAccountInterface'
import type { UserAccount } from '../../interfaces/UserInterface'
import type { ProfileDailyStats } from '../../interfaces/PerformanceInterface'
import type { Payment } from '../../interfaces/PaymentInterface'
import type { QuoteRequest } from '../../interfaces/QuoteRequestInterface'
import type { Review } from '../../interfaces/ReviewInterface'
import type { Subscription, SubscriptionEvent } from '../../interfaces/SubscriptionInterface'
import { ServiceError } from '../errors'
import { createSeedDatabase } from './seed'

/**
 * Base de dados simulada, guardada no localStorage do navegador.
 * Existe só para demonstrar o fluxo sem backend: quando a API existir,
 * os serviços passarão a fazer requisições e este arquivo deixará de ser usado.
 */
export interface MockDatabase {
  version: number
  categories: Category[]
  providers: ProviderAccount[]
  users: UserAccount[]
  settings: PlatformSettings
  subscriptions: Subscription[]
  payments: Payment[]
  /** Histórico das mudanças de assinatura (inclui ações administrativas). */
  subscriptionEvents: SubscriptionEvent[]
  /** Avaliações dos clientes, com a resposta do prestador. */
  reviews: Review[]
  /** Pedidos de orçamento enviados pelos clientes. */
  quoteRequests: QuoteRequest[]
  /** Visualizações do perfil e cliques de contato, somados por dia. */
  profileStats: ProfileDailyStats[]
}

const STORAGE_KEY = 'achei-mock-db'
// Versão 6: inclui as estatísticas do perfil. Bases de versões anteriores são recriadas.
export const DATABASE_VERSION = 6

let cache: MockDatabase | null = null

function isMockDatabase(value: unknown): value is MockDatabase {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as MockDatabase).version === DATABASE_VERSION &&
    Array.isArray((value as MockDatabase).providers) &&
    Array.isArray((value as MockDatabase).users) &&
    Array.isArray((value as MockDatabase).categories) &&
    Array.isArray((value as MockDatabase).subscriptions) &&
    Array.isArray((value as MockDatabase).payments) &&
    Array.isArray((value as MockDatabase).subscriptionEvents) &&
    Array.isArray((value as MockDatabase).reviews) &&
    Array.isArray((value as MockDatabase).quoteRequests) &&
    Array.isArray((value as MockDatabase).profileStats)
  )
}

function load(): MockDatabase {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed: unknown = JSON.parse(stored)
      if (isMockDatabase(parsed)) return parsed
    }
  } catch {
    // Dados corrompidos ou armazenamento indisponível: recomeça com a base inicial.
  }
  return createSeedDatabase()
}

function persist(database: MockDatabase) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(database))
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new ServiceError(
        'O armazenamento local do navegador está cheio. Remova algumas fotos e tente novamente.',
      )
    }
    // Sem armazenamento disponível (ex.: navegação privada restrita): mantém só em memória.
  }
}

/** Cópia somente leitura do estado atual. */
export function readDatabase(): Readonly<MockDatabase> {
  cache ??= load()
  return cache
}

/**
 * Aplica uma alteração de forma atômica: a mudança só vale se for salva com sucesso.
 * O retorno do `mutate` é devolvido ao chamador.
 */
export function writeDatabase<T>(mutate: (draft: MockDatabase) => T): T {
  const draft = structuredClone(readDatabase())
  const result = mutate(draft)
  persist(draft)
  cache = draft
  return result
}

/** Restaura os dados de demonstração originais. */
export function resetDatabase() {
  const fresh = createSeedDatabase()
  persist(fresh)
  cache = fresh
}
