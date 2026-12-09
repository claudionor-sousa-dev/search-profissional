/** Nota de 1 a 5 estrelas. */
export type ReviewRating = 1 | 2 | 3 | 4 | 5

export const REVIEW_RATINGS: readonly ReviewRating[] = [5, 4, 3, 2, 1]

/** Resposta pública do prestador a uma avaliação. */
export interface ReviewReply {
  text: string
  createdAt: string
}

export interface Review {
  id: string
  providerId: string
  /** Nome exibido do cliente (primeiro nome e inicial do sobrenome). */
  authorName: string
  rating: ReviewRating
  comment: string
  /** Serviço contratado, quando informado. */
  serviceName?: string
  createdAt: string
  reply: ReviewReply | null
}

/** Resumo exibido nos cards e no topo do perfil. */
export interface RatingSummary {
  /** Média com uma casa decimal (0 quando não há avaliações). */
  average: number
  total: number
}

/** Resumo completo, com a quantidade de avaliações por nota. */
export interface RatingBreakdown extends RatingSummary {
  distribution: Record<ReviewRating, number>
}

export type ReviewSort = 'recentes' | 'melhores'
