import type {
  ProviderAccount,
  ProviderAdminEditableField,
  ProviderAdminPatch,
  ProviderListFilters,
} from '../interfaces/ProviderAccountInterface'
import { normalizeText } from '../utils/text'
import { requireUser } from './mocks/authorization'
import { readDatabase, writeDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'
import { applyProviderPatch, findProvider, pickAllowed } from './mocks/providerRepository'
import { runSubscriptionMaintenance } from './mocks/subscriptionRepository'

/** Gerenciamento de prestadores — exclusivo do administrador. */

const ADMIN_EDITABLE_FIELDS: readonly ProviderAdminEditableField[] = [
  'name',
  'businessName',
  'type',
  'document',
  'email',
  'phone',
  'whatsapp',
  'categoryId',
  'additionalCategoryIds',
  'specialty',
  'summary',
  'about',
  'services',
  'yearsOfExperience',
  'location',
  'cep',
  'neighborhood',
  'coverage',
  'serviceAreas',
  'photoUrl',
  'gallery',
  'availability',
  'featured',
  'active',
]

function matchesFilters(provider: ProviderAccount, { query, categoryId, status }: ProviderListFilters): boolean {
  if (status === 'ativos' && !provider.active) return false
  if (status === 'inativos' && provider.active) return false
  if (categoryId && provider.categoryId !== categoryId && !provider.additionalCategoryIds.includes(categoryId)) {
    return false
  }
  const term = normalizeText(query)
  if (!term) return true
  const haystack = normalizeText(
    [provider.name, provider.businessName, provider.email, provider.location.city, provider.location.state].join(' '),
  )
  return haystack.includes(term)
}

export function listProviders(filters: ProviderListFilters): Promise<ProviderAccount[]> {
  return simulateRequest(() => {
    requireUser('providers:manage')
    runSubscriptionMaintenance()
    return readDatabase()
      .providers.filter((provider) => matchesFilters(provider, filters))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  })
}

export function getProviderById(id: string): Promise<ProviderAccount | null> {
  return simulateRequest(() => {
    requireUser('providers:manage')
    runSubscriptionMaintenance()
    return readDatabase().providers.find((provider) => provider.id === id) ?? null
  })
}

export function updateProvider(id: string, patch: ProviderAdminPatch): Promise<ProviderAccount> {
  return simulateRequest(() => {
    const admin = requireUser('providers:manage')
    runSubscriptionMaintenance()
    return writeDatabase((db) =>
      applyProviderPatch(db, id, pickAllowed(patch, ADMIN_EDITABLE_FIELDS), { id: admin.id, name: admin.name }),
    )
  }, 450)
}

export function setProviderActive(id: string, active: boolean): Promise<ProviderAccount> {
  return updateProvider(id, { active })
}

/**
 * Exclui o cadastro, o usuário vinculado e a assinatura. Os pagamentos são mantidos
 * como registro financeiro (o backend deverá seguir a política de retenção de dados).
 */
export function deleteProvider(id: string): Promise<void> {
  return simulateRequest(() => {
    requireUser('providers:manage')
    writeDatabase((db) => {
      const provider = findProvider(db, id)
      db.providers = db.providers.filter((item) => item.id !== id)
      db.users = db.users.filter((user) => user.id !== provider.userId)
      db.subscriptions = db.subscriptions.filter((subscription) => subscription.providerId !== id)
      db.subscriptionEvents = db.subscriptionEvents.filter((event) => event.providerId !== id)
      db.reviews = db.reviews.filter((review) => review.providerId !== id)
      db.quoteRequests = db.quoteRequests.filter((request) => request.providerId !== id)
      db.profileStats = db.profileStats.filter((day) => day.providerId !== id)
    })
  }, 500)
}
