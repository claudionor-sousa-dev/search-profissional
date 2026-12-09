import type { ProviderAccount, ProviderSelfEditableField, ProviderSelfPatch } from '../interfaces/ProviderAccountInterface'
import { hashPassword } from '../utils/crypto'
import { normalizeEmail } from '../utils/validators'
import { AuthorizationError, ServiceError } from './errors'
import { requireUser } from './mocks/authorization'
import { readDatabase, writeDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'
import { applyProviderPatch, assertEmailAvailable, findProvider, pickAllowed } from './mocks/providerRepository'
import { updateSessionUser } from './session'

/**
 * Serviços da área do prestador. Nenhuma função recebe o id do cadastro:
 * o prestador só consegue ler e alterar o próprio cadastro (o da sessão).
 */

const SELF_EDITABLE_FIELDS: readonly ProviderSelfEditableField[] = [
  'name',
  'businessName',
  'type',
  'document',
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
  'active',
]

function requireOwnProviderId(): string {
  const user = requireUser('own-profile:manage')
  if (!user.providerId) throw new AuthorizationError('Nenhum cadastro de prestador vinculado a esta conta.')
  return user.providerId
}

export function getMyProviderAccount(): Promise<ProviderAccount> {
  return simulateRequest(() => findProvider(readDatabase(), requireOwnProviderId()))
}

export function updateMyProviderAccount(patch: ProviderSelfPatch): Promise<ProviderAccount> {
  return simulateRequest(() => {
    const providerId = requireOwnProviderId()
    const allowed = pickAllowed(patch, SELF_EDITABLE_FIELDS)
    const updated = writeDatabase((db) => applyProviderPatch(db, providerId, allowed))
    if (allowed.name !== undefined) updateSessionUser({ name: updated.name })
    return updated
  }, 450)
}

/** Altera o e-mail de acesso, se a plataforma permitir, confirmando a senha atual. */
export async function changeMyEmail(newEmail: string, password: string): Promise<ProviderAccount> {
  const passwordHash = await hashPassword(password)

  return simulateRequest(() => {
    const user = requireUser('own-profile:manage')
    const providerId = requireOwnProviderId()
    const db = readDatabase()
    if (!db.settings.allowProviderEmailChange) {
      throw new ServiceError('A alteração de e-mail está desativada pela administração da plataforma.')
    }
    if (user.passwordHash !== passwordHash) throw new AuthorizationError('A senha informada está incorreta.')
    assertEmailAvailable(db, newEmail, user.id)

    const updated = writeDatabase((draft) => applyProviderPatch(draft, providerId, { email: normalizeEmail(newEmail) }))
    updateSessionUser({ email: updated.email })
    return updated
  }, 600)
}
