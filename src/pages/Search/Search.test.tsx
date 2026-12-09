import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import * as professionalService from '../../services/professionalService'
import { currentPath, renderApp } from '../../test/test-utils'

const results = () => screen.getByRole('region', { name: /encontrad/ })

describe('Pesquisa de profissionais', () => {
  it('mostra o carregamento e depois os profissionais do serviço procurado', async () => {
    renderApp('/buscar?q=eletricista')

    expect(screen.getByText('Buscando profissionais…')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Resultados para “eletricista”' })).toBeInTheDocument()

    const link = await screen.findByRole('link', { name: 'Carlos Mendes' })
    expect(link).toHaveAttribute('href', '/profissional/carlos-mendes-eletricista')
    expect(within(results()).getByText('2 profissionais encontrados')).toBeInTheDocument()
  })

  it('filtra por categoria e não exibe perfis sem período gratuito ou assinatura válidos', async () => {
    renderApp('/buscar?categoria=pintor')

    expect(await screen.findByRole('link', { name: 'Cor & Forma Pinturas' })).toBeInTheDocument()
    // Ana Paula Pinturas: período gratuito encerrado sem assinatura.
    expect(screen.queryByRole('link', { name: 'Ana Paula Pinturas' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Pintor' })).toBeInTheDocument()
  })

  it('mostra o estado vazio e permite limpar os filtros', async () => {
    const { user } = renderApp('/buscar?q=astronauta')

    expect(await screen.findByText('Nenhum profissional encontrado')).toBeInTheDocument()
    expect(within(results()).getByText('0 profissionais encontrados')).toBeInTheDocument()

    await user.click(within(results()).getByRole('button', { name: 'Limpar filtros' }))

    expect(await screen.findByText('13 profissionais encontrados')).toBeInTheDocument()
    expect(currentPath()).toBe('/buscar')
  })

  it('mostra o erro e permite tentar novamente', async () => {
    const search = vi.spyOn(professionalService, 'searchProfessionals')
    search.mockRejectedValueOnce(new Error('Falha de rede'))
    const { user } = renderApp('/buscar')

    expect(await screen.findByText('Não foi possível carregar os resultados')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByText('13 profissionais encontrados')).toBeInTheDocument()
  })

  it('mostra os filtros ativos como chips removíveis', async () => {
    const { user } = renderApp('/buscar?q=eletricista&categoria=eletricista')
    await screen.findByRole('link', { name: 'Carlos Mendes' })

    const chips = screen.getByRole('list', { name: 'Filtros ativos' })
    expect(within(chips).getAllByRole('button')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Filtros (2)' })).toBeInTheDocument()

    await user.click(within(chips).getByRole('button', { name: /“eletricista”/ }))

    expect(currentPath()).not.toContain('q=')
    expect(screen.getByRole('heading', { level: 1, name: 'Eletricista' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Filtros (1)' })).toBeInTheDocument()
  })

  it('abre o painel de filtros no celular, trava a rolagem e fecha com Esc ou pelo botão', async () => {
    const { user } = renderApp('/buscar')
    const toggle = screen.getByRole('button', { name: 'Filtros' })

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(document.body.style.overflow).toBe('hidden')

    await user.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(document.body.style.overflow).toBe('')

    await user.click(toggle)
    await user.click(screen.getByRole('button', { name: 'Ver resultados' }))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })
})
