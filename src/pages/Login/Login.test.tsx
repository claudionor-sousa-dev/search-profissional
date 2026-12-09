import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DEMO_ACCOUNTS } from '../../config/demoAccounts'
import { currentPath, renderApp, signIn } from '../../test/test-utils'

/** Preenche e envia o formulário de login. */
async function submitLogin(user: ReturnType<typeof renderApp>['user'], email: string, password: string) {
  if (email) await user.type(screen.getByLabelText('E-mail'), email)
  if (password) await user.type(screen.getByLabelText('Senha'), password)
  await user.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('Login', () => {
  describe('validação dos campos', () => {
    it('exige e-mail e senha antes de enviar', async () => {
      const { user } = renderApp('/login')
      await user.click(screen.getByRole('button', { name: 'Entrar' }))

      expect(screen.getByText('Informe seu e-mail.')).toBeInTheDocument()
      expect(screen.getByText('Informe sua senha.')).toBeInTheDocument()
      expect(screen.getByLabelText('E-mail')).toHaveAttribute('aria-invalid', 'true')
      expect(screen.getByLabelText('E-mail')).toHaveFocus()
      expect(currentPath()).toBe('/login')
    })

    it('recusa e-mail em formato inválido', async () => {
      const { user } = renderApp('/login')
      await submitLogin(user, 'prestador@', '123456')

      expect(screen.getByText('Informe um e-mail válido.')).toBeInTheDocument()
      expect(screen.queryByText('Informe sua senha.')).not.toBeInTheDocument()
    })
  })

  it('mostra e oculta a senha', async () => {
    const { user } = renderApp('/login')
    const password = screen.getByLabelText('Senha')
    await user.type(password, 'segredo1')
    expect(password).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }))
    expect(password).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Ocultar senha' })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Ocultar senha' }))
    expect(password).toHaveAttribute('type', 'password')
  })

  it('informa erro com credenciais inválidas, sem revelar qual campo está errado', async () => {
    const { user } = renderApp('/login')
    await submitLogin(user, DEMO_ACCOUNTS.provider.email, 'senha-errada')

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos.')
    expect(currentPath()).toBe('/login')
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
  })

  it('leva o prestador ao painel do prestador', async () => {
    const { user } = renderApp('/login')
    await submitLogin(user, DEMO_ACCOUNTS.provider.email, DEMO_ACCOUNTS.provider.password)

    expect(await screen.findByRole('heading', { name: 'Olá, Carlos!' })).toBeInTheDocument()
    expect(currentPath()).toBe('/painel')
    expect(await screen.findByText('Olá, Carlos! Que bom ter você de volta.')).toBeInTheDocument()
  })

  it('leva o administrador ao painel administrativo', async () => {
    const { user } = renderApp('/login')
    await submitLogin(user, DEMO_ACCOUNTS.admin.email, DEMO_ACCOUNTS.admin.password)

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
    expect(currentPath()).toBe('/admin')
  })

  it('aceita o e-mail com maiúsculas e espaços extras', async () => {
    const { user } = renderApp('/login')
    await submitLogin(user, '  PRESTADOR@teste.com ', DEMO_ACCOUNTS.provider.password)

    await waitFor(() => expect(currentPath()).toBe('/painel'))
  })

  it('preenche o formulário com as contas de demonstração', async () => {
    const { user } = renderApp('/login')
    await user.click(screen.getByRole('button', { name: /Administrador/ }))

    expect(screen.getByLabelText('E-mail')).toHaveValue(DEMO_ACCOUNTS.admin.email)
    expect(screen.getByLabelText('Senha')).toHaveValue(DEMO_ACCOUNTS.admin.password)
  })

  describe('redirecionamento', () => {
    it('volta à página restrita que o visitante tentou abrir', async () => {
      const { user } = renderApp('/painel/servicos')

      expect(await screen.findByText('Entre na sua conta para continuar.')).toBeInTheDocument()
      expect(currentPath()).toBe('/login')

      await submitLogin(user, DEMO_ACCOUNTS.provider.email, DEMO_ACCOUNTS.provider.password)
      expect(await screen.findByRole('heading', { name: 'Meus serviços' })).toBeInTheDocument()
      expect(currentPath()).toBe('/painel/servicos')
    })

    it('ignora o destino anterior quando ele não pertence ao perfil que entrou', async () => {
      const { user } = renderApp('/painel/servicos')
      await screen.findByText('Entre na sua conta para continuar.')

      await submitLogin(user, DEMO_ACCOUNTS.admin.email, DEMO_ACCOUNTS.admin.password)
      await waitFor(() => expect(currentPath()).toBe('/admin'))
    })

    it('quem já está conectado não vê o login e vai direto ao seu painel', async () => {
      await signIn('provider')
      renderApp('/login')

      await waitFor(() => expect(currentPath()).toBe('/painel'))
      expect(screen.queryByRole('button', { name: 'Entrar' })).not.toBeInTheDocument()
    })
  })
})
