import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { currentPath, renderApp, signIn } from '../../test/test-utils'

const ACCESS_DENIED = 'Você não tem permissão para acessar esta área'

describe('Proteção de rotas', () => {
  it.each(['/painel', '/painel/galeria', '/admin', '/admin/prestadores'])(
    'visitante sem login em %s é levado ao login',
    async (route) => {
      renderApp(route)
      await waitFor(() => expect(currentPath()).toBe('/login'))
      expect(screen.getByText('Entre na sua conta para continuar.')).toBeInTheDocument()
    },
  )

  it('prestador não acessa o painel administrativo', async () => {
    await signIn('provider')
    renderApp('/admin/prestadores')

    expect(await screen.findByText(ACCESS_DENIED)).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Prestadores' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir para o meu painel' })).toHaveAttribute('href', '/painel')
  })

  it('administrador não acessa o painel do prestador', async () => {
    await signIn('admin')
    renderApp('/painel')

    expect(await screen.findByText(ACCESS_DENIED)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir para o meu painel' })).toHaveAttribute('href', '/admin')
  })

  it('ao sair da conta, volta ao login sem guardar a página anterior', async () => {
    await signIn('provider')
    const { user } = renderApp('/painel/servicos')

    await user.click(await screen.findByRole('button', { name: /Sair da conta/ }))

    await waitFor(() => expect(currentPath()).toBe('/login'))
    expect(screen.queryByText('Entre na sua conta para continuar.')).not.toBeInTheDocument()
  })
})
