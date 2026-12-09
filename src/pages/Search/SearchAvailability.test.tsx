import { screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { currentPath, renderApp, setFixedDate } from '../../test/test-utils'

const results = () => screen.getByRole('region', { name: /encontrad/ })
const resultNames = () => within(results()).getAllByRole('article').map((card) => within(card).getByRole('heading').textContent)

describe('Pesquisa: filtros de disponibilidade', () => {
  beforeEach(() => {
    // Quarta-feira: dia de atendimento da maioria dos prestadores fictícios.
    setFixedDate(new Date(2026, 11, 9, 10, 0))
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('mostra só quem está disponível hoje (filtro lido da URL)', async () => {
    renderApp('/buscar?disponibilidade=hoje')

    expect(await screen.findByRole('link', { name: 'Carlos Mendes' })).toBeInTheDocument()
    expect(resultNames()).not.toContain('Roberto Alves') // volta em alguns dias
    expect(resultNames()).not.toContain('Felipe Costa') // não atende às quartas
    expect(resultNames()).not.toContain('Diego Rocha') // indisponível
    expect(screen.getByRole('radio', { name: 'Disponível hoje' })).toBeChecked()
    within(results())
      .getAllByRole('article')
      .forEach((card) => expect(within(card).getByText('Disponível hoje')).toBeInTheDocument())
  })

  it('filtra pelo painel, guarda na URL e permite remover pelo chip', async () => {
    const { user } = renderApp('/buscar')
    await screen.findByRole('link', { name: 'Diego Rocha' })

    await user.click(screen.getByRole('radio', { name: 'Disponível hoje ou em breve' }))

    expect(currentPath()).toBe('/buscar?disponibilidade=em-breve')
    expect(await screen.findByRole('link', { name: 'Roberto Alves' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Diego Rocha' })).not.toBeInTheDocument()

    const chips = screen.getByRole('list', { name: 'Filtros ativos' })
    await user.click(within(chips).getByRole('button', { name: /Disponível hoje ou em breve/ }))
    expect(currentPath()).toBe('/buscar')
    expect(await screen.findByRole('link', { name: 'Diego Rocha' })).toBeInTheDocument()
  })

  it('filtra quem atende emergências', async () => {
    const { user } = renderApp('/buscar')
    await screen.findByRole('link', { name: 'Carlos Mendes' })

    await user.click(screen.getByRole('checkbox', { name: 'Atende emergências' }))

    expect(currentPath()).toBe('/buscar?emergencia=sim')
    expect(await screen.findByRole('link', { name: 'Hidro Rápido' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Carlos Mendes' })).not.toBeInTheDocument()
    within(results())
      .getAllByRole('article')
      .forEach((card) => expect(within(card).getByText('Atende emergências')).toBeInTheDocument())
  })

  it('ignora valores desconhecidos na URL', async () => {
    renderApp('/buscar?disponibilidade=qualquer-coisa&emergencia=talvez')

    expect(await screen.findByRole('link', { name: 'Diego Rocha' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Qualquer disponibilidade' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Atende emergências' })).not.toBeChecked()
  })
})
