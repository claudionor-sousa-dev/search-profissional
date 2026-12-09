import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { currentPath, renderApp } from '../../test/test-utils'

describe('Página não encontrada', () => {
  it('é exibida para endereços inexistentes e leva de volta ao início', async () => {
    const { user } = renderApp('/endereco-que-nao-existe')

    expect(await screen.findByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Voltar para o início' }))
    expect(currentPath()).toBe('/')
  })
})
