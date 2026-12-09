import { useCallback, useMemo, useState } from 'react'
import { useAsync } from '../../hooks/useAsync'
import { useReviewSort } from '../../hooks/useReviewSort'
import type { Review } from '../../interfaces/ReviewInterface'
import { getProfessionalReviews } from '../../services/reviewService'
import { isReviewSort, REVIEW_SORT_OPTIONS, summarizeRatings } from '../../utils/reviews'
import { Button } from '../Button'
import { ReviewItem } from '../ReviewItem'
import { ReviewSummary } from '../ReviewSummary'
import { SelectField } from '../SelectField'
import { Skeleton } from '../Skeleton'
import { StatusMessage } from '../StatusMessage'
import styles from './ReviewsSection.module.scss'

const PAGE_SIZE = 5
const NO_REVIEWS: Review[] = []

interface ReviewsSectionProps {
  providerId: string
  providerName: string
}

/** Avaliações públicas de um profissional: resumo, ordenação e lista paginada. */
export function ReviewsSection({ providerId, providerName }: ReviewsSectionProps) {
  const loadReviews = useCallback(() => getProfessionalReviews(providerId), [providerId])
  const { state, retry } = useAsync(loadReviews)
  const reviews = state.status === 'success' ? state.data : NO_REVIEWS
  const breakdown = useMemo(() => summarizeRatings(reviews), [reviews])
  const { sort, setSort, sorted } = useReviewSort(reviews)
  const [visible, setVisible] = useState(PAGE_SIZE)

  if (state.status === 'loading') {
    return (
      <div className={styles.loading} aria-busy="true" aria-label="Carregando avaliações">
        <Skeleton height={120} radius="var(--radius-md)" />
        <Skeleton height={88} radius="var(--radius-md)" />
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <StatusMessage
        tone="error"
        icon="alert"
        title="Não foi possível carregar as avaliações"
        action={<Button variant="secondary" onClick={retry}>Tentar novamente</Button>}
      />
    )
  }

  if (reviews.length === 0) {
    return (
      <StatusMessage
        icon="star"
        title="Ainda não há avaliações"
        description={`${providerName} ainda não recebeu avaliações de clientes na plataforma.`}
      />
    )
  }

  const shown = sorted.slice(0, visible)

  return (
    <div className={styles.section}>
      <ReviewSummary breakdown={breakdown} />

      <div className={styles.toolbar}>
        <p className={styles.showing} aria-live="polite">
          Mostrando {shown.length} de {reviews.length}
        </p>
        <SelectField
          id={`reviews-sort-${providerId}`}
          label="Ordenar por"
          options={REVIEW_SORT_OPTIONS}
          value={sort}
          onChange={(event) => {
            if (isReviewSort(event.target.value)) setSort(event.target.value)
          }}
          className={styles.sort}
        />
      </div>

      <div className={styles.list}>
        {shown.map((review) => (
          <ReviewItem key={review.id} review={review} providerName={providerName} />
        ))}
      </div>

      {visible < sorted.length && (
        <Button variant="secondary" icon="plus" onClick={() => setVisible((count) => count + PAGE_SIZE)} className={styles.more}>
          Ver mais avaliações
        </Button>
      )}
    </div>
  )
}
