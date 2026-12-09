import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { THEME_STORAGE_KEY } from '../../utils/theme'
import { ThemeToggle } from './ThemeToggle'

const root = document.documentElement

describe('ThemeToggle', () => {
  afterEach(() => {
    delete root.dataset.theme
  })

  it('alterna entre claro e escuro e salva a preferência', async () => {
    const user = userEvent.setup({ delay: null })
    render(<ThemeToggle />)
    const toggle = screen.getByRole('switch', { name: 'Modo escuro' })

    expect(toggle).not.toBeChecked()
    expect(toggle).toHaveAttribute('title', 'Mudar para o modo escuro')

    await user.click(toggle)
    expect(toggle).toBeChecked()
    expect(root.dataset.theme).toBe('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(toggle).toHaveAttribute('title', 'Mudar para o modo claro')

    await user.click(toggle)
    expect(toggle).not.toBeChecked()
    expect(root.dataset.theme).toBe('light')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })

  it('acompanha a troca de tema feita em outra aba', () => {
    render(<ThemeToggle />)

    act(() => {
      fireEvent(window, new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'dark' }))
    })
    expect(screen.getByRole('switch', { name: 'Modo escuro' })).toBeChecked()

    // Valores desconhecidos são ignorados.
    act(() => {
      fireEvent(window, new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'roxo' }))
    })
    expect(screen.getByRole('switch', { name: 'Modo escuro' })).toBeChecked()
  })
})
