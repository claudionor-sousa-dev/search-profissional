import type { RatingBreakdown, Review, ReviewSort } from '../interfaces/ReviewInterface'

export const REVIEW_REPLY_LIMITS = { min: 5, max: 500 } as const

export const REVIEW_SORT_OPTIONS: { value: ReviewSort; label: string }[] = [
  { value: 'recentes', label: 'Mais recentes' },
  { value: 'melhores', label: 'Melhores avaliações' },
]

export function isReviewSort(value: string): value is ReviewSort {
  return REVIEW_SORT_OPTIONS.some((option) => option.value === value)
}

/** Média (uma casa decimal), total e distribuição das notas. */
export function summarizeRatings(reviews: readonly Pick<Review, 'rating'>[]): RatingBreakdown {
  const distribution: RatingBreakdown['distribution'] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  let sum = 0
  for (const { rating } of reviews) {
    distribution[rating] += 1
    sum += rating
  }
  const total = reviews.length
  return { average: total > 0 ? Math.round((sum / total) * 10) / 10 : 0, total, distribution }
}

const byNewest = (a: Review, b: Review) => b.createdAt.localeCompare(a.createdAt)

/** Nova lista ordenada: mais recentes ou melhores notas (empate: a mais recente primeiro). */
export function sortReviews(reviews: readonly Review[], sort: ReviewSort): Review[] {
  const sorted = [...reviews]
  return sort === 'melhores' ? sorted.sort((a, b) => b.rating - a.rating || byNewest(a, b)) : sorted.sort(byNewest)
}

const ratingFormatter = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** Ex.: 4.25 → "4,3". */
export function formatRating(value: number): string {
  return ratingFormatter.format(value)
}
