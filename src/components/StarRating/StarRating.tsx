import { formatRating } from '../../utils/reviews'
import { Icon } from '../Icon'
import styles from './StarRating.module.scss'

const STARS = [1, 2, 3, 4, 5]

interface StarRatingProps {
  /** Nota de 0 a 5 (aceita frações, ex.: 4,3). */
  value: number
  size?: number
  className?: string
}

/** Estrelas somente leitura. Leitores de tela ouvem "Nota X de 5". */
export function StarRating({ value, size = 16, className }: StarRatingProps) {
  const clamped = Math.min(Math.max(value, 0), 5)
  const row = (filled: boolean) =>
    STARS.map((star) => (
      <Icon key={star} name="star" size={size} fill={filled ? 'currentColor' : 'none'} strokeWidth={1.6} />
    ))

  return (
    <span
      className={[styles.stars, className].filter(Boolean).join(' ')}
      role="img"
      aria-label={`Nota ${formatRating(clamped)} de 5`}
    >
      <span className={styles.empty}>{row(false)}</span>
      <span className={styles.filled} style={{ width: `${(clamped / 5) * 100}%` }}>
        {row(true)}
      </span>
    </span>
  )
}
