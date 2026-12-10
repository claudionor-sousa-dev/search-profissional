import { REJECTION_REASON_LIMITS } from '../config/verificationOptions'
import type { ProviderAccount } from '../interfaces/ProviderAccountInterface'
import type { VerificationStatus } from '../interfaces/VerificationInterface'
import { onlyDigits } from './masks'

type IdentityFields = Pick<ProviderAccount, 'name' | 'type' | 'document'>

/** Situações em que alterar a identidade invalida a verificação (RN-03). */
export function isVerificationAtStake(status: VerificationStatus): boolean {
  return status === 'verificado' || status === 'em-analise'
}

/** Indica se o patch muda nome, tipo ou CPF/CNPJ (ignorando espaços e máscara). */
export function hasIdentityChanged(current: IdentityFields, patch: Partial<IdentityFields>): boolean {
  return (
    (patch.name !== undefined && patch.name.trim() !== current.name.trim()) ||
    (patch.type !== undefined && patch.type !== current.type) ||
    (patch.document !== undefined && onlyDigits(patch.document) !== onlyDigits(current.document))
  )
}

/** Mensagem de erro do motivo da rejeição, ou null quando válido. */
export function validateRejectionReason(reason: string): string | null {
  const length = reason.trim().length
  if (length < REJECTION_REASON_LIMITS.min) {
    return `Explique o motivo com pelo menos ${REJECTION_REASON_LIMITS.min} caracteres.`
  }
  if (length > REJECTION_REASON_LIMITS.max) return `Use no máximo ${REJECTION_REASON_LIMITS.max} caracteres.`
  return null
}

/** O cadastro tem os dados mínimos para pedir a verificação (RN-04). */
export function canRequestVerification(account: Pick<ProviderAccount, 'name' | 'document' | 'verification'>): boolean {
  const digits = onlyDigits(account.document).length
  return (
    (account.verification.status === 'nao-solicitada' || account.verification.status === 'rejeitado') &&
    account.name.trim().length >= 3 &&
    (digits === 11 || digits === 14)
  )
}
