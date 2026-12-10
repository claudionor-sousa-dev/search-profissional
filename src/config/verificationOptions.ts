import type { BadgeTone } from '../components/StatusBadge'
import type { IconName } from '../components/Icon'
import type {
  ProviderVerification,
  VerificationQueueFilter,
  VerificationStatus,
} from '../interfaces/VerificationInterface'

export const VERIFICATION_STATUS: Record<VerificationStatus, { label: string; tone: BadgeTone; icon: IconName }> = {
  'nao-solicitada': { label: 'Não solicitada', tone: 'neutral', icon: 'shield' },
  'em-analise': { label: 'Em análise', tone: 'info', icon: 'hourglass' },
  verificado: { label: 'Verificado', tone: 'success', icon: 'shield' },
  rejeitado: { label: 'Rejeitada', tone: 'danger', icon: 'alert' },
}

export const VERIFICATION_QUEUE_OPTIONS: { value: VerificationQueueFilter; label: string }[] = [
  { value: 'em-analise', label: 'Em análise' },
  { value: 'verificado', label: 'Verificados' },
  { value: 'rejeitado', label: 'Rejeitados' },
]

export const REJECTION_REASON_LIMITS = { min: 10, max: 500 } as const

export const EMPTY_VERIFICATION: ProviderVerification = {
  status: 'nao-solicitada',
  requestedAt: null,
  reviewedAt: null,
  reviewedBy: null,
  rejectionReason: null,
}

export function isVerificationQueueFilter(value: unknown): value is VerificationQueueFilter {
  return VERIFICATION_QUEUE_OPTIONS.some((option) => option.value === value)
}
