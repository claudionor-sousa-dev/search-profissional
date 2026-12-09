import type { ProviderAccount, ProviderAdminPatch } from '../../interfaces/ProviderAccountInterface'
import { validateAvailability } from '../../utils/availability'
import { isValidEmail, normalizeEmail } from '../../utils/validators'
import { ServiceError } from '../errors'
import type { MockDatabase } from './database'
import { prepareActivation, SYSTEM_ACTOR, type SubscriptionActor } from './subscriptionRepository'

/** Operações sobre cadastros de prestadores, compartilhadas pelos serviços do prestador e do administrador. */

export function findProvider(db: Readonly<MockDatabase>, id: string): ProviderAccount {
  const provider = db.providers.find((item) => item.id === id)
  if (!provider) throw new ServiceError('Cadastro de prestador não encontrado.')
  return provider
}

/** Mantém apenas as chaves permitidas (o backend fará o mesmo). */
export function pickAllowed<T extends object, K extends keyof T>(patch: T, allowed: readonly K[]): Pick<T, K> {
  const result = {} as Pick<T, K>
  for (const key of allowed) {
    if (key in patch && patch[key] !== undefined) result[key] = patch[key]
  }
  return result
}

export function assertEmailAvailable(db: Readonly<MockDatabase>, email: string, exceptUserId: string | null) {
  if (!isValidEmail(email)) throw new ServiceError('Informe um e-mail válido.')
  const taken = db.users.some((user) => user.email === normalizeEmail(email) && user.id !== exceptUserId)
  if (taken) throw new ServiceError('Este e-mail já está em uso por outra conta.')
}

function validatePatch(db: Readonly<MockDatabase>, provider: ProviderAccount, patch: ProviderAdminPatch) {
  if (patch.name !== undefined && patch.name.trim().length < 3) throw new ServiceError('Informe um nome válido.')
  if (patch.categoryId !== undefined && !db.categories.some((category) => category.id === patch.categoryId)) {
    throw new ServiceError('Categoria inválida.')
  }
  if (patch.email !== undefined) assertEmailAvailable(db, patch.email, provider.userId)
  if (patch.availability !== undefined) {
    const [message] = Object.values(validateAvailability(patch.availability))
    if (message) throw new ServiceError(message)
  }
  if (patch.services !== undefined && patch.services.length === 0) {
    throw new ServiceError('Mantenha pelo menos um serviço cadastrado.')
  }
}

/**
 * Aplica alterações a um cadastro, mantendo o usuário vinculado em sincronia.
 * Ativar o perfil passa pela regra de assinatura (inicia o teste na primeira vez
 * ou recusa quando não há teste válido nem assinatura vigente).
 */
export function applyProviderPatch(
  db: MockDatabase,
  id: string,
  patch: ProviderAdminPatch,
  actor: SubscriptionActor = SYSTEM_ACTOR,
): ProviderAccount {
  const provider = findProvider(db, id)
  validatePatch(db, provider, patch)
  if (patch.active === true && !provider.active) prepareActivation(db, provider.id, actor)

  const changes = { ...patch }
  if (changes.email !== undefined) changes.email = normalizeEmail(changes.email)
  if (changes.additionalCategoryIds !== undefined) {
    const mainCategory = changes.categoryId ?? provider.categoryId
    changes.additionalCategoryIds = changes.additionalCategoryIds.filter((categoryId) => categoryId !== mainCategory)
  }

  Object.assign(provider, changes, { updatedAt: new Date().toISOString() })

  const user = db.users.find((item) => item.id === provider.userId)
  if (user) {
    user.name = provider.name
    user.email = provider.email
  }
  return provider
}
