import { EMPTY_VERIFICATION } from '../../config/verificationOptions'
import type { ProviderVerification } from '../../interfaces/VerificationInterface'
import { daysAgo } from '../../utils/date'

const REVIEWER = { id: 'u-admin', name: 'Ana Administradora' }

/** Exemplos fictícios de cada situação (dias desde o pedido e desde a análise). */
const PLANS: Record<string, (now: number) => ProviderVerification> = {
  'p-02': (now) => reviewed('verificado', 60, 58, now),
  'p-03': (now) => reviewed('verificado', 45, 44, now),
  'p-05': (now) => reviewed('verificado', 30, 29, now),
  'p-11': (now) => reviewed('verificado', 12, 11, now),
  'p-06': (now) => pending(2, now),
  'p-12': (now) => pending(0.4, now),
  'p-09': (now) => ({
    ...reviewed('rejeitado', 9, 8, now),
    rejectionReason: 'O CNPJ informado não corresponde ao nome comercial do cadastro. Revise os dados e solicite novamente.',
  }),
}

function pending(requestedDaysAgo: number, now: number): ProviderVerification {
  return { ...EMPTY_VERIFICATION, status: 'em-analise', requestedAt: daysAgo(requestedDaysAgo, now) }
}

function reviewed(
  status: 'verificado' | 'rejeitado',
  requestedDaysAgo: number,
  reviewedDaysAgo: number,
  now: number,
): ProviderVerification {
  return {
    status,
    requestedAt: daysAgo(requestedDaysAgo, now),
    reviewedAt: daysAgo(reviewedDaysAgo, now),
    reviewedBy: { ...REVIEWER },
    rejectionReason: null,
  }
}

/** Situação inicial da verificação. A conta de demonstração começa sem pedido, para testar o fluxo. */
export function seedVerification(providerId: string, now: number): ProviderVerification {
  return PLANS[providerId]?.(now) ?? { ...EMPTY_VERIFICATION }
}
