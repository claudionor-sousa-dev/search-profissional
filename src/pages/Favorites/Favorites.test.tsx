import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import * as professionalService from '../../services/professionalService'
import { readDatabase, writeDatabase } from '../../services/mocks/database'
import { currentPath, renderApp } from '../../test/test-utils'
import { getFavoriteIds, toggleFavorite } from '../../utils/favorites'

const providerByName = (name: string) => {
  const provider = readDatabase().providers.find((item) => item.name === name)
  if (!provider) throw new Error(`Prestador ${name} não encontrado.`)
  return provider
}

const counter = (count: number) =>
  screen.getByRole('link', { name: count === 1 ? 'Favoritos (1 perfil salvo)' : `Favoritos (${count} perfis salvos)` })

describe('Favoritos', () => {
  it('CA-01: favoritar um card na busca muda o botão e o contador sem abrir o perfil', async () => {
    const { user } = renderApp('/buscar?q=eletricista')
    const button = await screen.findByRole('button', { name: 'Salvar Carlos Mendes nos favoritos' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(counter(0)).toBeInTheDocument()

    await user.click(button)

    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(counter(1)).toBeInTheDocument()
    expect(currentPath()).toBe('/buscar?q=eletricista')
  })

  it('lista os favoritos e permite remover pela própria lista', async () => {
    const carlos = providerByName('Carlos Mendes')
    toggleFavorite(carlos.id)
    const { user } = renderApp('/favoritos')

    expect(await screen.findByRole('heading', { level: 1, name: 'Favoritos' })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Carlos Mendes' })).toBeInTheDocument()
    expect(screen.getByText('1 profissional salvo')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Salvar Carlos Mendes nos favoritos' }))

    expect(await screen.findByText('Você ainda não salvou nenhum profissional')).toBeInTheDocument()
    expect(getFavoriteIds()).toEqual([])
    expect(counter(0)).toBeInTheDocument()
  })

  it('CA-03: sem favoritos, mostra o estado vazio com link para a busca', async () => {
    const { user } = renderApp('/favoritos')

    expect(await screen.findByText('Você ainda não salvou nenhum profissional')).toBeInTheDocument()
    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Buscar profissionais' }))
    expect(currentPath()).toBe('/buscar')
  })

  it('CA-04: perfil desativado não aparece e sai da lista salva', async () => {
    const carlos = providerByName('Carlos Mendes')
    const other = readDatabase().providers.find((item) => item.active && item.id !== carlos.id && item.name !== 'Ana Paula Pinturas')
    if (!other) throw new Error('Prestador ativo não encontrado.')
    toggleFavorite(carlos.id)
    toggleFavorite(other.id)
    writeDatabase((draft) => {
      const target = draft.providers.find((item) => item.id === other.id)
      if (target) target.active = false
    })

    renderApp('/favoritos')

    expect(await screen.findByRole('link', { name: 'Carlos Mendes' })).toBeInTheDocument()
    expect(screen.getByText('1 profissional salvo')).toBeInTheDocument()
    expect(getFavoriteIds()).toEqual([carlos.id])
    expect(counter(1)).toBeInTheDocument()
  })

  it('mostra o erro e permite tentar novamente', async () => {
    const spy = vi.spyOn(professionalService, 'getProfessionalsByIds').mockRejectedValueOnce(new Error('falha'))
    const { user } = renderApp('/favoritos')

    expect(await screen.findByText('Não foi possível carregar os favoritos')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByText('Você ainda não salvou nenhum profissional')).toBeInTheDocument()
    spy.mockRestore()
  })
})
