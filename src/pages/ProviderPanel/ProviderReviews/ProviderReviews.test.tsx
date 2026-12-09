import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readDatabase, writeDatabase } from '../../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../../services/mocks/demoAccounts'
import { renderApp, signIn } from '../../../test/test-utils'

const demoReviews = () => readDatabase().reviews.filter((review) => review.providerId === DEMO_PROVIDER_ID)

async function openReviews() {
  await signIn('provider')
  const { user } = renderApp('/painel/avaliacoes')
  await screen.findByRole('list', { name: 'Distribuição das notas' })
  return user
}

describe('Painel do prestador: avaliações', () => {
  it('mostra o resumo e quantas avaliações aguardam resposta', async () => {
    await openReviews()
    const pending = demoReviews().filter((review) => !review.reply).length

    expect(screen.getByText(`${pending} avaliações aguardam sua resposta.`)).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(demoReviews().length)
  })

  it('filtra as avaliações sem resposta', async () => {
    const user = await openReviews()

    await user.selectOptions(screen.getByLabelText('Mostrar'), 'sem-resposta')

    const articles = screen.getAllByRole('article')
    expect(articles).toHaveLength(demoReviews().filter((review) => !review.reply).length)
    expect(screen.queryByText(/^Resposta de/)).not.toBeInTheDocument()
  })

  it('valida e publica a resposta a um comentário', async () => {
    const user = await openReviews()
    const [newest] = screen.getAllByRole('article')

    await user.click(within(newest).getByRole('button', { name: /^Responder/ }))
    const field = within(newest).getByLabelText('Sua resposta')
    await user.type(field, 'Oi')
    await user.click(within(newest).getByRole('button', { name: 'Publicar resposta' }))
    expect(within(newest).getByText('Escreva pelo menos 5 caracteres.')).toBeInTheDocument()

    await user.type(field, ', obrigado pela avaliação!')
    await user.click(within(newest).getByRole('button', { name: 'Publicar resposta' }))

    expect(await screen.findByText('Resposta publicada.')).toBeInTheDocument()
    expect(within(newest).getByText('Oi, obrigado pela avaliação!')).toBeInTheDocument()
    expect(within(newest).getByRole('button', { name: /^Editar resposta/ })).toBeInTheDocument()
    expect(demoReviews().filter((review) => review.reply?.text === 'Oi, obrigado pela avaliação!')).toHaveLength(1)
  })

  it('permite editar uma resposta já publicada', async () => {
    const user = await openReviews()
    const answered = screen.getByText('Resposta de Carlos Mendes').closest('article')
    if (!answered) throw new Error('Avaliação respondida não encontrada.')

    await user.click(within(answered).getByRole('button', { name: /^Editar resposta/ }))
    const field = within(answered).getByLabelText('Sua resposta')
    expect(field).toHaveValue('Obrigado pela confiança! Qualquer coisa é só chamar.')

    await user.clear(field)
    await user.type(field, 'Obrigado! Volte sempre.')
    await user.click(within(answered).getByRole('button', { name: 'Publicar resposta' }))

    expect(await screen.findByText('Resposta atualizada.')).toBeInTheDocument()
    expect(within(answered).getByText('Obrigado! Volte sempre.')).toBeInTheDocument()
  })

  it('mostra o estado vazio quando ainda não há avaliações', async () => {
    writeDatabase((db) => {
      db.reviews = db.reviews.filter((review) => review.providerId !== DEMO_PROVIDER_ID)
    })
    await signIn('provider')
    renderApp('/painel/avaliacoes')

    expect(await screen.findByText('Você ainda não recebeu avaliações')).toBeInTheDocument()
  })
})
