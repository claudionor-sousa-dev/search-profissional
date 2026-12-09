import { useMemo, useState } from 'react'
import type { Review, ReviewSort } from '../interfaces/ReviewInterface'
import { sortReviews } from '../utils/reviews'

/** Ordenação escolhida pelo usuário e a lista já ordenada. */
export function useReviewSort(reviews: readonly Review[], initial: ReviewSort = 'recentes') {
  const [sort, setSort] = useState<ReviewSort>(initial)
  const sorted = useMemo(() => sortReviews(reviews, sort), [reviews, sort])
  return { sort, setSort, sorted }
}
