import type { QuoteRequest, QuoteRequestFormValues, QuoteRequestStatus } from '../interfaces/QuoteRequestInterface'
import { createId } from '../utils/crypto'
import { hasQuoteRequestErrors, isQuoteDeadline, normalizeQuoteRequest, validateQuoteRequest } from '../utils/quoteRequestValidation'
import { canPublishProfile } from '../utils/subscription'
import { AuthorizationError, ServiceError } from './errors'
import { requireOwnProvider } from './mocks/authorization'
import { readDatabase, writeDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'
import { findSubscription, runSubscriptionMaintenance } from './mocks/subscriptionRepository'

/**
 * Solicitações de orçamento. O envio é público (o cliente não precisa de conta);
 * a leitura e as mudanças de status são exclusivas do prestador que recebeu o pedido.
 */

/** Envia um pedido de orçamento a um profissional com perfil público. */
export function sendQuoteRequest(providerId: string, values: QuoteRequestFormValues): Promise<QuoteRequest> {
  return simulateRequest(() => {
    // Validação repetida aqui, como o backend fará: o formulário pode ser contornado.
    if (hasQuoteRequestErrors(validateQuoteRequest(values)) || !isQuoteDeadline(values.deadline)) {
      throw new ServiceError('Revise os campos destacados e tente novamente.')
    }

    runSubscriptionMaintenance()
    const db = readDatabase()
    const provider = db.providers.find((item) => item.id === providerId)
    if (!provider || !provider.active || !canPublishProfile(findSubscription(db, providerId), Date.now())) {
      throw new ServiceError('Este profissional não está recebendo solicitações no momento.')
    }

    const request: QuoteRequest = {
      id: createId('q-'),
      providerId,
      ...normalizeQuoteRequest({ ...values, deadline: values.deadline }),
      status: 'nova',
      createdAt: new Date().toISOString(),
      respondedAt: null,
    }
    writeDatabase((draft) => {
      draft.quoteRequests.push(request)
    })
    return request
  }, 700)
}

/** Solicitações recebidas pelo prestador autenticado, das mais recentes para as mais antigas. */
export function getMyQuoteRequests(): Promise<QuoteRequest[]> {
  return simulateRequest(() => {
    const { providerId } = requireOwnProvider()
    return readDatabase()
      .quoteRequests.filter((request) => request.providerId === providerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  })
}

/** Altera a situação de uma solicitação do próprio prestador (guarda a data da primeira resposta). */
export function updateQuoteRequestStatus(requestId: string, status: QuoteRequestStatus): Promise<QuoteRequest> {
  return simulateRequest(() => {
    const { providerId } = requireOwnProvider()
    return writeDatabase((db) => {
      const request = db.quoteRequests.find((item) => item.id === requestId)
      if (!request) throw new ServiceError('Esta solicitação não existe mais.')
      if (request.providerId !== providerId) throw new AuthorizationError()
      request.status = status
      if (status === 'respondida' && !request.respondedAt) request.respondedAt = new Date().toISOString()
      return request
    })
  }, 300)
}
