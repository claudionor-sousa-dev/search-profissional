import { TRIAL_DAYS } from '../../config/subscription'
import { useNow } from '../../hooks/useNow'
import { daysUntil, formatDateTime } from '../../utils/date'
import { pluralize } from '../../utils/text'
import styles from './TrialIndicator.module.scss'

interface TrialIndicatorProps {
  startedAt: string
  endsAt: string
  compact?: boolean
}

/** Contagem regressiva do período gratuito, com barra de progresso e horário de término. */
export function TrialIndicator({ startedAt, endsAt, compact = false }: TrialIndicatorProps) {
  const now = useNow()
  const start = new Date(startedAt).getTime()
  const end = new Date(endsAt).getTime()
  const daysLeft = daysUntil(endsAt, now)
  const remaining = end > start ? Math.min(1, Math.max(0, (end - now) / (end - start))) : 0
  const endingSoon = daysLeft <= 1

  return (
    <div className={[styles.indicator, compact && styles.compact, endingSoon && styles.soon].filter(Boolean).join(' ')}>
      <p className={styles.days}>
        <strong>{pluralize(daysLeft, 'dia', 'dias')}</strong>
        <span>{daysLeft === 1 ? 'restante' : 'restantes'} de {TRIAL_DAYS} do período gratuito</span>
      </p>
      <div
        className={styles.meter}
        role="meter"
        aria-label="Tempo restante do período gratuito"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(remaining * 100)}
      >
        <span style={{ width: `${remaining * 100}%` }} />
      </div>
      <p className={styles.end}>Termina em {formatDateTime(endsAt)}</p>
    </div>
  )
}
