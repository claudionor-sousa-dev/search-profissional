import type { Review } from '../interfaces/ReviewInterface'
import { REVIEW_REPLY_LIMITS, sortReviews } from '../utils/reviews'
import { AuthorizationError, ServiceError } from './errors'
import { requireOwnProvider } from './mocks/authorization'
import { readDatabase, writeDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'

/**
 * Avaliações dos clientes. Por enquanto vêm apenas da base simulada:
 * o envio de novas avaliações depende das contas de cliente, previstas para o backend.
 */

function reviewsOf(providerId: string): Review[] {
  return sortReviews(
    readDatabase().reviews.filter((review) => review.providerId === providerId),
    'recentes',
  )
}

/** Avaliações públicas de um profissional, das mais recentes para as mais antigas. */
export function getProfessionalReviews(providerId: string): Promise<Review[]> {
  return simulateRequest(() => reviewsOf(providerId))
}

/** Avaliações recebidas pelo prestador autenticado. */
export function getMyReviews(): Promise<Review[]> {
  return simulateRequest(() => reviewsOf(requireOwnProvider().providerId))
}

/** Publica ou substitui a resposta do prestador autenticado a uma avaliação dele. */
export function replyToReview(reviewId: string, text: string): Promise<Review> {
  return simulateRequest(() => {
    const { providerId } = requireOwnProvider()
    const reply = text.trim()
    if (reply.length < REVIEW_REPLY_LIMITS.min || reply.length > REVIEW_REPLY_LIMITS.max) {
      throw new ServiceError(
        `A resposta deve ter entre ${REVIEW_REPLY_LIMITS.min} e ${REVIEW_REPLY_LIMITS.max} caracteres.`,
      )
    }

    return writeDatabase((db) => {
      const review = db.reviews.find((item) => item.id === reviewId)
      if (!review) throw new ServiceError('Esta avaliação não existe mais.')
      if (review.providerId !== providerId) throw new AuthorizationError()
      review.reply = { text: reply, createdAt: new Date().toISOString() }
      return review
    })
  }, 500)
}
