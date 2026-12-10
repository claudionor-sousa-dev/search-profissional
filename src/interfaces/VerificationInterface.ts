import type { ProviderType } from './ProfessionalInterface'

export type VerificationStatus = 'nao-solicitada' | 'em-analise' | 'verificado' | 'rejeitado'

/** Situação da verificação dos dados cadastrais do prestador (só o último pedido é guardado). */
export interface ProviderVerification {
  status: VerificationStatus
  requestedAt: string | null
  reviewedAt: string | null
  /** Administrador que analisou (nome guardado para exibição). */
  reviewedBy: { id: string; name: string } | null
  /** Obrigatório quando rejeitado. */
  rejectionReason: string | null
}

/** Item da fila de análise do administrador. */
export interface VerificationRequest {
  providerId: string
  providerName: string
  type: ProviderType
  document: string
  city: string
  verification: ProviderVerification
}

/** Filtro da fila: pedidos aguardando análise ou já analisados. */
export type VerificationQueueFilter = Exclude<VerificationStatus, 'nao-solicitada'>
