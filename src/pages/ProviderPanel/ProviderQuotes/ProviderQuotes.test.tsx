import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readDatabase, writeDatabase } from '../../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../../services/mocks/demoAccounts'
import { renderApp, signIn } from '../../../test/test-utils'

const demoRequests = () => readDatabase().quoteRequests.filter((request) => request.providerId === DEMO_PROVIDER_ID)
const byClient = (name: string) => demoRequests().find((request) => request.clientName === name)

async function openQuotes() {
  await signIn('provider')
  const { user } = renderApp('/painel/orcamentos')
  await screen.findAllByRole('article')
  return user
}

/** Card da solicitação nova mais recente. */
function newestPending() {
  const [card] = screen.getAllByRole('article').filter((article) => within(article).queryByText('Nova'))
  const name = card.getAttribute('aria-label')?.replace('Solicitação de ', '') ?? ''
  return { card, name }
}

describe('Painel do prestador: orçamentos', () => {
  it('lista o histórico e filtra por situação', async () => {
    const user = await openQuotes()
    const pending = demoRequests().filter((request) => request.status === 'nova').length

    expect(screen.getAllByRole('article')).toHaveLength(demoRequests().length)
    expect(screen.getByText(`${pending} novas solicitações aguardam resposta.`)).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Mostrar'), 'arquivada')
    const archived = screen.getAllByRole('article')
    expect(archived).toHaveLength(demoRequests().filter((request) => request.status === 'arquivada').length)
    expect(within(archived[0]).getByRole('button', { name: 'Reabrir' })).toBeInTheDocument()
  })

  it('mostra os dados de contato do cliente e responde pelo WhatsApp, marcando como respondida', async () => {
    const user = await openQuotes()
    const { card, name } = newestPending()
    const request = byClient(name)

    const whatsapp = within(card).getByRole('link', { name: /Responder no WhatsApp/ })
    expect(whatsapp).toHaveAttribute('href', expect.stringContaining(`https://wa.me/${request?.whatsapp}`))
    expect(within(card).getByText(request?.description ?? '')).toBeInTheDocument()

    await user.click(whatsapp)

    expect(await screen.findByText('Solicitação marcada como respondida.')).toBeInTheDocument()
    expect(within(card).getByText('Respondida')).toBeInTheDocument()
    expect(byClient(name)).toMatchObject({ status: 'respondida', respondedAt: expect.any(String) as unknown })
  })

  it('arquiva e reabre uma solicitação', async () => {
    const user = await openQuotes()
    const { card, name } = newestPending()

    await user.click(within(card).getByRole('button', { name: 'Arquivar' }))
    expect(await screen.findByText('Solicitação arquivada.')).toBeInTheDocument()
    expect(byClient(name)?.status).toBe('arquivada')

    await user.click(within(card).getByRole('button', { name: 'Reabrir' }))
    expect(await screen.findByText('Solicitação reaberta.')).toBeInTheDocument()
    expect(byClient(name)?.status).toBe('nova')
  })

  it('mostra o estado vazio quando ainda não há pedidos', async () => {
    writeDatabase((db) => {
      db.quoteRequests = db.quoteRequests.filter((request) => request.providerId !== DEMO_PROVIDER_ID)
    })
    await signIn('provider')
    renderApp('/painel/orcamentos')

    expect(await screen.findByText('Você ainda não recebeu pedidos de orçamento')).toBeInTheDocument()
  })
})
