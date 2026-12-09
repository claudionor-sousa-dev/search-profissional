import { SUBSCRIPTION_STATUS_META } from '../../config/subscription'
import type { SubscriptionStatus } from '../../interfaces/SubscriptionInterface'
import { StatusBadge } from '../StatusBadge'

interface SubscriptionStatusBadgeProps {
  status: SubscriptionStatus
}

/** Selo com a situação da assinatura (período gratuito, ativa, vencida…). */
export function SubscriptionStatusBadge({ status }: SubscriptionStatusBadgeProps) {
  const { label, tone } = SUBSCRIPTION_STATUS_META[status]
  return (
    <StatusBadge tone={tone} dot>
      {label}
    </StatusBadge>
  )
}
