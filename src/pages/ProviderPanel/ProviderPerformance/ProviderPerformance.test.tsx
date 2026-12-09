import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { writeDatabase } from '../../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../../services/mocks/demoAccounts'
import { renderApp, signIn } from '../../../test/test-utils'

async function openPerformance() {
  await signIn('provider')
  const { user } = renderApp('/painel/desempenho')
  await screen.findByRole('region', { name: 'Indicadores do período' })
  return user
}

const tableRows = (name: string) => within(screen.getByRole('table', { name })).getAllByRole('row').slice(1)

describe('Painel do prestador: desempenho', () => {
  it('mostra os indicadores do período e os gráficos', async () => {
    await openPerformance()
    const stats = screen.getByRole('region', { name: 'Indicadores do período' })

    for (const label of [
      'Visualizações do perfil',
      'Contatos realizados',
      'Cliques no WhatsApp',
      'Solicitações recebidas',
      'Taxa de resposta',
      'Tempo médio de resposta',
    ]) {
      expect(within(stats).getByRole('heading', { name: label })).toBeInTheDocument()
    }
    expect(screen.getByRole('radio', { name: '30 dias' })).toBeChecked()
    expect(tableRows('Visualizações do perfil no período')).toHaveLength(30)
  })

  it('troca o período entre 7 dias, 30 dias e 12 meses', async () => {
    const user = await openPerformance()

    await user.click(screen.getByRole('radio', { name: '7 dias' }))
    await screen.findByText(/^De \d{2}\/\d{2}\/\d{4} a/)
    await expect.poll(() => tableRows('Contatos realizados no período').length).toBe(7)

    await user.click(screen.getByRole('radio', { name: '12 meses' }))
    await expect.poll(() => tableRows('Contatos realizados no período').length).toBe(12)
  })

  it('exibe a tabela de dados quando solicitada', async () => {
    const user = await openPerformance()
    const [toggle] = screen.getAllByRole('button', { name: 'Ver dados em tabela' })

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveTextContent('Ocultar tabela')
  })

  it('avisa quando ainda não há dados no período', async () => {
    writeDatabase((db) => {
      db.profileStats = db.profileStats.filter((day) => day.providerId !== DEMO_PROVIDER_ID)
      db.quoteRequests = db.quoteRequests.filter((request) => request.providerId !== DEMO_PROVIDER_ID)
    })
    await openPerformance()

    expect(screen.getByText('Ainda não há dados neste período')).toBeInTheDocument()
    expect(screen.getAllByText('—')).toHaveLength(2)
  })
})
