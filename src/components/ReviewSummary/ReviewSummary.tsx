import { REVIEW_RATINGS, type RatingBreakdown } from '../../interfaces/ReviewInterface'
import { formatRating } from '../../utils/reviews'
import { pluralize } from '../../utils/text'
import { StarRating } from '../StarRating'
import styles from './ReviewSummary.module.scss'

interface ReviewSummaryProps {
  breakdown: RatingBreakdown
}

/** Nota média, total de avaliações e distribuição por número de estrelas. */
export function ReviewSummary({ breakdown }: ReviewSummaryProps) {
  const { average, total, distribution } = breakdown

  return (
    <div className={styles.summary}>
      <div className={styles.overall}>
        <p className={styles.average}>{formatRating(average)}</p>
        <StarRating value={average} size={18} />
        <p className={styles.total}>{pluralize(total, 'avaliação', 'avaliações')}</p>
      </div>

      <ul className={styles.distribution} aria-label="Distribuição das notas">
        {REVIEW_RATINGS.map((rating) => {
          const count = distribution[rating]
          const percent = total > 0 ? Math.round((count / total) * 100) : 0
          return (
            <li key={rating} className={styles.row}>
              <span className={styles.label}>{pluralize(rating, 'estrela', 'estrelas')}</span>
              <span className={styles.bar} aria-hidden="true">
                <span className={styles.fill} style={{ width: `${percent}%` }} />
              </span>
              <span className={styles.count}>
                {count}
                <span className="visually-hidden"> ({percent}%)</span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
