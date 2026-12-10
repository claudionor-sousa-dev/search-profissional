import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithRouter } from '../../test/test-utils'
import { getFavoriteIds } from '../../utils/favorites'
import { FavoriteButton } from './FavoriteButton'

describe('FavoriteButton', () => {
  it('RNF-01: informa o estado com aria-pressed e tem o nome do profissional', async () => {
    const { user } = renderWithRouter(<FavoriteButton professionalId="p-01" professionalName="Carlos Mendes" />)
    const button = screen.getByRole('button', { name: 'Salvar Carlos Mendes nos favoritos' })
    expect(button).toHaveAttribute('aria-pressed', 'false')

    await user.click(button)

    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(getFavoriteIds()).toEqual(['p-01'])

    await user.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(getFavoriteIds()).toEqual([])
  })

  it('mostra "Salvar" e "Salvo" na versão com texto', async () => {
    const { user } = renderWithRouter(<FavoriteButton professionalId="p-01" professionalName="Carlos Mendes" showLabel />)

    expect(screen.getByText('Salvar')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Salvar Carlos Mendes nos favoritos' }))
    expect(screen.getByText('Salvo')).toBeInTheDocument()
  })
})
