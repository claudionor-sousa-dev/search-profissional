import type { AvailabilityState, ProviderAvailability } from '../../interfaces/AvailabilityInterface'
import { getAvailabilityInfo } from '../../utils/availability'
import { StatusBadge, type BadgeTone } from '../StatusBadge'

const TONES: Record<AvailabilityState, BadgeTone> = {
  hoje: 'success',
  'em-breve': 'info',
  indisponivel: 'neutral',
}

interface AvailabilityBadgeProps {
  availability: ProviderAvailability
  /** Exibe o complemento (ex.: "a partir de segunda-feira"). */
  showDetail?: boolean
}

/** Selo com a disponibilidade de hoje. */
export function AvailabilityBadge({ availability, showDetail = false }: AvailabilityBadgeProps) {
  const info = getAvailabilityInfo(availability)
  return (
    <StatusBadge tone={TONES[info.state]} dot>
      {info.label}
      {showDetail && info.detail ? ` (${info.detail})` : ''}
    </StatusBadge>
  )
}
