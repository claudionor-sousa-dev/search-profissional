import { describe, expect, it } from 'vitest'
import { signIn } from '../test/test-utils'
import { readDatabase } from './mocks/database'
import { DEMO_PROVIDER_ID } from './mocks/demoAccounts'
import { getMyReviews, getProfessionalReviews, replyToReview } from './reviewService'

const reviewOf = (providerId: string) => readDatabase().reviews.find((review) => review.providerId === providerId)

describe('reviewService', () => {
  it('lista as avaliações públicas de um profissional, das mais recentes para as mais antigas', async () => {
    const reviews = await getProfessionalReviews(DEMO_PROVIDER_ID)

    expect(reviews.length).toBeGreaterThan(0)
    expect(reviews.every((review) => review.providerId === DEMO_PROVIDER_ID)).toBe(true)
    const dates = reviews.map((review) => review.createdAt)
    expect(dates).toEqual([...dates].sort().reverse())
  })

  it('exige login para listar as avaliações do próprio prestador', async () => {
    await expect(getMyReviews()).rejects.toThrow('Sua sessão expirou. Entre novamente.')
  })

  it('publica a resposta do prestador na avaliação dele', async () => {
    await signIn('provider')
    const target = readDatabase().reviews.find((review) => review.providerId === DEMO_PROVIDER_ID && !review.reply)
    if (!target) throw new Error('Avaliação sem resposta não encontrada.')

    const updated = await replyToReview(target.id, '  Obrigado pelo retorno!  ')

    expect(updated.reply?.text).toBe('Obrigado pelo retorno!')
    expect(readDatabase().reviews.find((review) => review.id === target.id)?.reply?.text).toBe('Obrigado pelo retorno!')
  })

  it('recusa respostas muito curtas e avaliações de outro prestador', async () => {
    await signIn('provider')
    const own = reviewOf(DEMO_PROVIDER_ID)
    const other = reviewOf('p-03')
    if (!own || !other) throw new Error('Avaliações de exemplo não encontradas.')

    await expect(replyToReview(own.id, 'ok')).rejects.toThrow('A resposta deve ter entre 5 e 500 caracteres.')
    await expect(replyToReview(other.id, 'Resposta indevida.')).rejects.toThrow(
      'Você não tem permissão para realizar esta ação.',
    )
    expect(reviewOf('p-03')?.reply).toEqual(other.reply)
  })
})
