import { describe, expect, it } from 'vitest'
import type { Review, ReviewRating } from '../interfaces/ReviewInterface'
import { formatRating, sortReviews, summarizeRatings } from './reviews'

function review(id: string, rating: ReviewRating, createdAt: string): Review {
  return { id, providerId: 'p-x', authorName: 'Cliente T.', rating, comment: 'Comentário.', createdAt, reply: null }
}

const REVIEWS = [
  review('a', 3, '2026-01-10T10:00:00.000Z'),
  review('b', 5, '2026-01-05T10:00:00.000Z'),
  review('c', 5, '2026-01-20T10:00:00.000Z'),
  review('d', 1, '2026-01-25T10:00:00.000Z'),
]

describe('utils/reviews', () => {
  it('calcula média com uma casa decimal, total e distribuição das notas', () => {
    expect(summarizeRatings(REVIEWS)).toEqual({
      average: 3.5,
      total: 4,
      distribution: { 1: 1, 2: 0, 3: 1, 4: 0, 5: 2 },
    })
    expect(summarizeRatings([{ rating: 5 }, { rating: 4 }, { rating: 4 }]).average).toBe(4.3)
  })

  it('retorna média zero quando não há avaliações', () => {
    expect(summarizeRatings([])).toEqual({ average: 0, total: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } })
  })

  it('ordena por mais recentes ou por melhores notas (empate: a mais recente primeiro)', () => {
    expect(sortReviews(REVIEWS, 'recentes').map((item) => item.id)).toEqual(['d', 'c', 'a', 'b'])
    expect(sortReviews(REVIEWS, 'melhores').map((item) => item.id)).toEqual(['c', 'b', 'a', 'd'])
    // Não altera a lista original.
    expect(REVIEWS.map((item) => item.id)).toEqual(['a', 'b', 'c', 'd'])
  })

  it('formata a nota no padrão brasileiro', () => {
    expect(formatRating(4.25)).toBe('4,3')
    expect(formatRating(5)).toBe('5,0')
  })
})
