import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { login } from '../../../services/authService'
import { readDatabase, writeDatabase } from '../../../services/mocks/database'
import { currentPath, getSection, renderApp, signIn } from '../../../test/test-utils'

async function openSettings() {
  await signIn('admin')
  const { user } = renderApp('/admin/configuracoes')
  await screen.findByRole('switch', { name: 'Prestadores podem alterar o e-mail de acesso' })
  return user
}

describe('Painel administrativo: configurações', () => {
  it('salva as regras da plataforma e permite descartar alterações não salvas', async () => {
    const user = await openSettings()
    const save = screen.getByRole('button', { name: 'Salvar configurações' })
    const discard = screen.getByRole('button', { name: 'Descartar' })
    const emailSwitch = screen.getByRole('switch', { name: 'Prestadores podem alterar o e-mail de acesso' })
    const period = screen.getByLabelText('Período de “cadastros recentes” no dashboard')

    expect(save).toBeDisabled()
    expect(emailSwitch).toBeChecked()

    await user.click(emailSwitch)
    expect(emailSwitch).not.toBeChecked()
    await user.click(discard)
    expect(emailSwitch).toBeChecked()
    expect(save).toBeDisabled()

    await user.click(emailSwitch)
    await user.selectOptions(period, '7')
    await user.click(save)

    expect(await screen.findByText('Configurações salvas.')).toBeInTheDocument()
    expect(readDatabase().settings).toMatchObject({ allowProviderEmailChange: false, recentSignupDays: 7 })
    await waitFor(() => expect(screen.getByRole('button', { name: 'Salvar configurações' })).toBeDisabled())
  })

  it('valida e altera a senha do administrador', async () => {
    const user = await openSettings()
    const section = getSection('Minha senha')
    const submit = within(section).getByRole('button', { name: 'Alterar senha' })

    await user.click(submit)
    expect(within(section).getByText('Informe a senha atual.')).toBeInTheDocument()
    expect(within(section).getByText('A nova senha não atende aos requisitos.')).toBeInTheDocument()

    await user.type(within(section).getByLabelText('Senha atual'), 'admin123')
    await user.type(within(section).getByLabelText('Nova senha'), 'admin123')
    expect(within(section).getByText('A nova senha deve ser diferente da atual.')).toBeInTheDocument()

    await user.clear(within(section).getByLabelText('Nova senha'))
    await user.type(within(section).getByLabelText('Nova senha'), 'novaSenha2026')
    await user.type(within(section).getByLabelText('Confirmar nova senha'), 'outraSenha2026')
    expect(within(section).getByText('As senhas não coincidem.')).toBeInTheDocument()

    await user.clear(within(section).getByLabelText('Confirmar nova senha'))
    await user.type(within(section).getByLabelText('Confirmar nova senha'), 'novaSenha2026')
    await user.click(submit)

    expect(await screen.findByText('Senha alterada com sucesso.')).toBeInTheDocument()
    expect(within(section).getByLabelText('Senha atual')).toHaveValue('')
    await expect(login({ email: 'admin@teste.com', password: 'admin123', remember: false })).rejects.toThrow()
    await expect(login({ email: 'admin@teste.com', password: 'novaSenha2026', remember: false })).resolves.toMatchObject({
      email: 'admin@teste.com',
    })
  })

  it('informa quando a senha atual está incorreta', async () => {
    const user = await openSettings()
    const section = getSection('Minha senha')

    await user.type(within(section).getByLabelText('Senha atual'), 'senhaErrada1')
    await user.type(within(section).getByLabelText('Nova senha'), 'novaSenha2026')
    await user.type(within(section).getByLabelText('Confirmar nova senha'), 'novaSenha2026')
    await user.click(within(section).getByRole('button', { name: 'Alterar senha' }))

    expect(await within(section).findByText('A senha atual está incorreta.')).toBeInTheDocument()
  })

  it('restaura os dados de demonstração após confirmação e pede novo login', async () => {
    writeDatabase((db) => {
      db.settings.recentSignupDays = 90
    })
    const user = await openSettings()

    await user.click(screen.getByRole('button', { name: 'Restaurar dados originais' }))
    const dialog = screen.getByRole('dialog', { name: 'Restaurar dados de demonstração?' })
    await user.click(within(dialog).getByRole('button', { name: 'Restaurar dados' }))

    expect(await screen.findByText('Dados de demonstração restaurados. Entre novamente.')).toBeInTheDocument()
    await waitFor(() => expect(currentPath()).toBe('/login'))
    expect(readDatabase().settings.recentSignupDays).toBe(30)
  })
})
