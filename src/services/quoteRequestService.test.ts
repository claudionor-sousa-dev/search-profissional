import { describe, expect, it } from 'vitest'
import type { QuoteRequestFormValues } from '../interfaces/QuoteRequestInterface'
import { signIn } from '../test/test-utils'
import { readDatabase } from './mocks/database'
import { DEMO_PROVIDER_ID } from './mocks/demoAccounts'
import { getMyQuoteRequests, sendQuoteRequest, updateQuoteRequestStatus } from './quoteRequestService'

const VALUES: QuoteRequestFormValues = {
  clientName: 'Cliente Teste',
  serviceName: 'Iluminação e luminárias',
  description: 'Quero instalar spots de LED na sala e no corredor.',
  city: 'São Paulo',
  neighborhood: 'Vila Nova',
  phone: '',
  whatsapp: '(11) 98765-4321',
  deadline: 'este-mes',
}

const requestsOf = (providerId: string) => readDatabase().quoteRequests.filter((request) => request.providerId === providerId)

describe('quoteRequestService', () => {
  it('registra o pedido como nova solicitação do profissional, sem exigir login', async () => {
    const before = requestsOf(DEMO_PROVIDER_ID).length

    const request = await sendQuoteRequest(DEMO_PROVIDER_ID, VALUES)

    expect(request).toMatchObject({ providerId: DEMO_PROVIDER_ID, status: 'nova', whatsapp: '5511987654321', respondedAt: null })
    expect(requestsOf(DEMO_PROVIDER_ID)).toHaveLength(before + 1)
  })

  it('recusa pedidos inválidos ou para perfis que não estão publicados', async () => {
    await expect(sendQuoteRequest(DEMO_PROVIDER_ID, { ...VALUES, whatsapp: '' })).rejects.toThrow(
      'Revise os campos destacados e tente novamente.',
    )
    // p-07: período gratuito encerrado, perfil fora do ar.
    await expect(sendQuoteRequest('p-07', VALUES)).rejects.toThrow(
      'Este profissional não está recebendo solicitações no momento.',
    )
    expect(requestsOf('p-07')).toHaveLength(0)
  })

  it('lista só as solicitações do prestador autenticado, das mais recentes para as mais antigas', async () => {
    await expect(getMyQuoteRequests()).rejects.toThrow('Sua sessão expirou. Entre novamente.')

    await signIn('provider')
    const requests = await getMyQuoteRequests()

    expect(requests.length).toBe(requestsOf(DEMO_PROVIDER_ID).length)
    expect(requests.every((request) => request.providerId === DEMO_PROVIDER_ID)).toBe(true)
    const dates = requests.map((request) => request.createdAt)
    expect(dates).toEqual([...dates].sort().reverse())
  })

  it('marca como respondida guardando a data e impede alterar pedidos de outro prestador', async () => {
    await signIn('provider')
    const pending = requestsOf(DEMO_PROVIDER_ID).find((request) => request.status === 'nova')
    const other = requestsOf('p-03')[0]
    if (!pending || !other) throw new Error('Solicitações de exemplo não encontradas.')

    const updated = await updateQuoteRequestStatus(pending.id, 'respondida')
    expect(updated.status).toBe('respondida')
    expect(updated.respondedAt).not.toBeNull()

    await expect(updateQuoteRequestStatus(other.id, 'arquivada')).rejects.toThrow(
      'Você não tem permissão para realizar esta ação.',
    )
    expect(requestsOf('p-03')[0].status).toBe(other.status)
  })
})
