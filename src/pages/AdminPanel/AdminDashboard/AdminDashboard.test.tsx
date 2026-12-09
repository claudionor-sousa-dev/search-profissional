import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { getSection, renderApp, signIn } from '../../../test/test-utils'

/** Valor exibido no cartão de indicador com o rótulo informado. */
function statCard(label: string): HTMLElement {
  const card = screen.getByRole('heading', { name: label, level: 3 }).closest<HTMLElement>('article')
  if (!card) throw new Error(`Indicador "${label}" não encontrado.`)
  return card
}

describe('Painel administrativo: dashboard', () => {
  it('exibe os indicadores de prestadores e de assinaturas calculados a partir da base', async () => {
    await signIn('admin')
    renderApp('/admin')

    expect(await screen.findByText('Carregando indicadores…')).toBeInTheDocument()
    await screen.findByRole('heading', { name: 'Dashboard', level: 1 })

    // Base de demonstração: 16 prestadores; 3 sem acesso (teste encerrado, assinatura vencida e teste não iniciado).
    expect(within(statCard('Prestadores cadastrados')).getByText('16')).toBeInTheDocument()
    expect(within(statCard('Perfis ativos')).getByText('13')).toBeInTheDocument()
    expect(within(statCard('Perfis ativos')).getByText('81% do total')).toBeInTheDocument()
    expect(within(statCard('Perfis inativos')).getByText('3')).toBeInTheDocument()

    // Assinaturas: 10 pagas (uma cancelada, ainda vigente), 2 testes, 2 vencidas e 1 pagamento pendente.
    expect(within(statCard('Assinaturas ativas')).getByText('10')).toBeInTheDocument()
    expect(within(statCard('Assinaturas ativas')).getByText('+ 1 pagamento pendente')).toBeInTheDocument()
    expect(within(statCard('Em período gratuito')).getByText('2')).toBeInTheDocument()
    expect(within(statCard('Assinaturas vencidas')).getByText('2')).toBeInTheDocument()
    // Receita recorrente: 9 renovações ativas (a cancelada não entra) × R$ 19,99.
    expect(within(statCard('Receita mensal recorrente')).getByText(/R\$\s179,91/)).toBeInTheDocument()
  })

  it('lista os últimos cadastros com link para o detalhe', async () => {
    await signIn('admin')
    renderApp('/admin')
    await screen.findByRole('heading', { name: 'Dashboard', level: 1 })

    const links = within(getSection('Últimos cadastros'))
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('/admin/prestadores/'))
    expect(links.length).toBeGreaterThan(0)
  })
})
