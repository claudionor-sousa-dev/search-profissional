import type { ProviderAccount, ProviderSelfEditableField, ProviderSelfPatch } from '../interfaces/ProviderAccountInterface'
import { EMPTY_VERIFICATION } from '../config/verificationOptions'
import { hashPassword } from '../utils/crypto'
import { normalizeEmail } from '../utils/validators'
import { hasIdentityChanged, isVerificationAtStake } from '../utils/verification'
import { AuthorizationError, ServiceError } from './errors'
import { requireOwnProvider, requireUser } from './mocks/authorization'
import { readDatabase, writeDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'
import { applyProviderPatch, assertEmailAvailable, findProvider, pickAllowed } from './mocks/providerRepository'
import { runSubscriptionMaintenance } from './mocks/subscriptionRepository'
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
  'availability',
  'active',
]

export function getMyProviderAccount(): Promise<ProviderAccount> {
  return simulateRequest(() => {
    const providerId = requireOwnProvider().providerId
    runSubscriptionMaintenance()
    return findProvider(readDatabase(), providerId)
  })
}

export function updateMyProviderAccount(patch: ProviderSelfPatch): Promise<ProviderAccount> {
  return simulateRequest(() => {
    const { providerId, actor } = requireOwnProvider()
    runSubscriptionMaintenance()
    const allowed = pickAllowed(patch, SELF_EDITABLE_FIELDS)
    const updated = writeDatabase((db) => {
      const current = findProvider(db, providerId)
      // RN-03: mudar nome, tipo ou documento invalida a verificação (só quando o próprio prestador altera).
      const resetVerification = isVerificationAtStake(current.verification.status) && hasIdentityChanged(current, allowed)
      const provider = applyProviderPatch(db, providerId, allowed, actor)
      if (resetVerification) provider.verification = { ...EMPTY_VERIFICATION }
      return provider
    })
    if (allowed.name !== undefined) updateSessionUser({ name: updated.name })
    return updated
  }, 450)
}

/** Altera o e-mail de acesso, se a plataforma permitir, confirmando a senha atual. */
export async function changeMyEmail(newEmail: string, password: string): Promise<ProviderAccount> {
  const passwordHash = await hashPassword(password)

  return simulateRequest(() => {
    const user = requireUser('own-profile:manage')
    const providerId = requireOwnProvider().providerId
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
