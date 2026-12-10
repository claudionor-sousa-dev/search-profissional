import { EMPTY_VERIFICATION, isVerificationQueueFilter } from '../config/verificationOptions'
import type { ProviderAccount } from '../interfaces/ProviderAccountInterface'
import type { VerificationQueueFilter, VerificationRequest } from '../interfaces/VerificationInterface'
import { getProviderDisplayName } from '../utils/providerMapper'
import { canRequestVerification, validateRejectionReason } from '../utils/verification'
import { ServiceError } from './errors'
import { requireOwnProvider, requireUser } from './mocks/authorization'
import { readDatabase, writeDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'
import { findProvider } from './mocks/providerRepository'

/**
 * Verificação do perfil. O prestador só pede (confirmando os dados já cadastrados);
 * aprovar e rejeitar são exclusivos do administrador. O status nunca muda por outro caminho.
 */

function toRequest(provider: ProviderAccount): VerificationRequest {
  return {
    providerId: provider.id,
    providerName: getProviderDisplayName(provider),
    type: provider.type,
    document: provider.document,
    city: `${provider.location.city}/${provider.location.state}`,
    verification: provider.verification,
  }
}

/** Envia o pedido de verificação do prestador autenticado. */
export function requestMyVerification(): Promise<ProviderAccount> {
  return simulateRequest(() => {
    const { providerId } = requireOwnProvider()
    return writeDatabase((db) => {
      const provider = findProvider(db, providerId)
      const { status } = provider.verification
      if (status === 'em-analise') throw new ServiceError('Seu pedido de verificação já está em análise.')
      if (status === 'verificado') throw new ServiceError('Seu perfil já está verificado.')
      if (!canRequestVerification(provider)) {
        throw new ServiceError('Complete o nome e o CPF/CNPJ no seu perfil antes de solicitar a verificação.')
      }
      provider.verification = { ...EMPTY_VERIFICATION, status: 'em-analise', requestedAt: new Date().toISOString() }
      return provider
    })
  }, 500)
}

/** Fila do administrador: em análise (mais antigos primeiro) ou já analisados (mais recentes primeiro). */
export function listVerificationRequests(status: VerificationQueueFilter): Promise<VerificationRequest[]> {
  return simulateRequest(() => {
    requireUser('providers:manage')
    if (!isVerificationQueueFilter(status)) throw new ServiceError('Filtro inválido.')
    const requests = readDatabase()
      .providers.filter((provider) => provider.verification.status === status)
      .map(toRequest)
    return status === 'em-analise'
      ? requests.sort((a, b) => (a.verification.requestedAt ?? '').localeCompare(b.verification.requestedAt ?? ''))
      : requests.sort((a, b) => (b.verification.reviewedAt ?? '').localeCompare(a.verification.reviewedAt ?? ''))
  })
}

function review(providerId: string, decide: (provider: ProviderAccount, reviewer: { id: string; name: string }) => void) {
  const admin = requireUser('providers:manage')
  return writeDatabase((db) => {
    const provider = findProvider(db, providerId)
    if (provider.verification.status !== 'em-analise') {
      throw new ServiceError('Este pedido já foi analisado ou não está mais em análise.')
    }
    decide(provider, { id: admin.id, name: admin.name })
    return toRequest(provider)
  })
}

export function approveVerification(providerId: string): Promise<VerificationRequest> {
  return simulateRequest(
    () =>
      review(providerId, (provider, reviewer) => {
        provider.verification = {
          ...provider.verification,
          status: 'verificado',
          reviewedAt: new Date().toISOString(),
          reviewedBy: reviewer,
          rejectionReason: null,
        }
      }),
    400,
  )
}

/** Rejeita o pedido com um motivo, que o prestador verá no painel. */
export function rejectVerification(providerId: string, reason: string): Promise<VerificationRequest> {
  return simulateRequest(() => {
    const error = validateRejectionReason(reason)
    if (error) throw new ServiceError(error)
    return review(providerId, (provider, reviewer) => {
      provider.verification = {
        ...provider.verification,
        status: 'rejeitado',
        reviewedAt: new Date().toISOString(),
        reviewedBy: reviewer,
        rejectionReason: reason.trim(),
      }
    })
  }, 400)
}
