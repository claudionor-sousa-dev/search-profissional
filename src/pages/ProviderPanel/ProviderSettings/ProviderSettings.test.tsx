import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readDatabase, writeDatabase } from '../../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../../services/mocks/demoAccounts'
import { getSection, renderApp, signIn } from '../../../test/test-utils'

const isDemoActive = () => readDatabase().providers.find((provider) => provider.id === DEMO_PROVIDER_ID)?.active

async function openSettings() {
  await signIn('provider')
  const { user } = renderApp('/painel/configuracoes')
  await screen.findByRole('heading', { name: 'Configurações', level: 1 })
  return user
}

describe('Painel do prestador: ativação e desativação do perfil', () => {
  it('desativa o perfil após confirmação, avisando que o teste continua contando', async () => {
    const user = await openSettings()

    await user.click(screen.getByRole('switch', { name: 'Perfil ativo' }))
    const dialog = screen.getByRole('dialog', { name: 'Desativar seu perfil?' })
    expect(dialog).toHaveTextContent('o período gratuito continua contando enquanto o perfil estiver desativado')

    await user.click(within(dialog).getByRole('button', { name: 'Desativar perfil' }))

    expect(await screen.findByText('Seu perfil foi desativado.')).toBeInTheDocument()
    expect(await screen.findByRole('switch', { name: 'Perfil inativo' })).not.toBeChecked()
    expect(isDemoActive()).toBe(false)
  })

  it('cancelar a confirmação mantém o perfil ativo', async () => {
    const user = await openSettings()

    await user.click(screen.getByRole('switch', { name: 'Perfil ativo' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Perfil ativo' })).toBeChecked()
    expect(isDemoActive()).toBe(true)
  })

  it('reativa o perfil enquanto o período gratuito vale', async () => {
    writeDatabase((db) => {
      const provider = db.providers.find((item) => item.id === DEMO_PROVIDER_ID)
      if (provider) provider.active = false
    })
    const user = await openSettings()

    await user.click(screen.getByRole('switch', { name: 'Perfil inativo' }))

    expect(await screen.findByText('Seu perfil está visível para os clientes.')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('switch', { name: 'Perfil ativo' })).toBeChecked())
    expect(isDemoActive()).toBe(true)
  })

  it('bloqueia a ativação depois que o período gratuito termina e oferece a assinatura', async () => {
    writeDatabase((db) => {
      const subscription = db.subscriptions.find((item) => item.providerId === DEMO_PROVIDER_ID)
      if (subscription) subscription.trialEndsAt = new Date(Date.now() - 60_000).toISOString()
    })
    await openSettings()

    const visibility = getSection('Visibilidade do perfil')
    expect(within(visibility).getByRole('switch', { name: 'Perfil inativo' })).toBeDisabled()
    expect(within(visibility).getByText('Para ativar o perfil, é preciso ter uma assinatura ativa.')).toBeInTheDocument()
    expect(within(visibility).getByRole('link', { name: 'Assinar agora' })).toHaveAttribute('href', '/painel/assinatura')
    // O vencimento desativou o perfil automaticamente.
    expect(isDemoActive()).toBe(false)
  })
})

describe('Painel do prestador: e-mail de acesso', () => {
  const demoEmail = () => readDatabase().providers.find((provider) => provider.id === DEMO_PROVIDER_ID)?.email

  it('valida o formulário e altera o e-mail após confirmar a senha', async () => {
    const user = await openSettings()
    const section = getSection('E-mail de acesso')
    const newEmail = await within(section).findByLabelText('Novo e-mail')
    const submit = within(section).getByRole('button', { name: 'Alterar e-mail' })

    await user.click(submit)
    expect(within(section).getByText('Informe um e-mail válido.')).toBeInTheDocument()
    expect(within(section).getByText('Confirme com a sua senha.')).toBeInTheDocument()

    await user.type(newEmail, 'prestador@teste.com')
    await user.click(submit)
    expect(within(section).getByText('Este já é o seu e-mail atual.')).toBeInTheDocument()

    await user.clear(newEmail)
    await user.type(newEmail, 'admin@teste.com')
    await user.type(within(section).getByLabelText('Senha atual'), '123456')
    await user.click(submit)
    expect(await within(section).findByText('Este e-mail já está em uso por outra conta.')).toBeInTheDocument()

    await user.clear(newEmail)
    await user.type(newEmail, 'Novo.Contato@Exemplo.com')
    await user.click(submit)

    expect(await screen.findByText('E-mail de acesso alterado.')).toBeInTheDocument()
    expect(section).toHaveTextContent('E-mail atual: novo.contato@exemplo.com')
    expect(demoEmail()).toBe('novo.contato@exemplo.com')
  })

  it('recusa a troca quando a senha está incorreta', async () => {
    const user = await openSettings()
    const section = getSection('E-mail de acesso')

    await user.type(await within(section).findByLabelText('Novo e-mail'), 'outro@exemplo.com')
    await user.type(within(section).getByLabelText('Senha atual'), 'errada')
    await user.click(within(section).getByRole('button', { name: 'Alterar e-mail' }))

    expect(await within(section).findByText('A senha informada está incorreta.')).toBeInTheDocument()
    expect(demoEmail()).toBe('prestador@teste.com')
  })

  it('esconde o formulário quando a administração desativa a troca de e-mail', async () => {
    writeDatabase((db) => {
      db.settings.allowProviderEmailChange = false
    })
    await openSettings()
    const section = getSection('E-mail de acesso')

    expect(
      await within(section).findByText(/A alteração de e-mail está temporariamente desativada pela administração/),
    ).toBeInTheDocument()
    expect(within(section).queryByLabelText('Novo e-mail')).not.toBeInTheDocument()
  })
})
