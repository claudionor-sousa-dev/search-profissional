import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { UserRole } from '../../../interfaces/UserInterface'
import { login } from '../../../services/authService'
import { readDatabase } from '../../../services/mocks/database'
import { getRow, renderApp, signIn } from '../../../test/test-utils'

const userByEmail = (email: string) => readDatabase().users.find((user) => user.email === email)

async function openUsers() {
  await signIn('admin')
  const { user } = renderApp('/admin/usuarios')
  await screen.findByText('18 usuários')
  return user
}

describe('Painel administrativo: usuários', () => {
  it('lista administradores e prestadores, identificando a conta atual', async () => {
    await openUsers()

    const me = getRow('admin@teste.com')
    expect(within(me).getByText('Você')).toBeInTheDocument()
    expect(within(me).queryByRole('button', { name: 'Bloquear' })).not.toBeInTheDocument()
    expect(within(getRow('prestador@teste.com')).getByRole('link', { name: 'Ver cadastro' })).toHaveAttribute(
      'href',
      '/admin/prestadores/p-01',
    )
  })

  it('filtra por perfil e pesquisa por nome ou e-mail', async () => {
    const user = await openUsers()

    await user.selectOptions(screen.getByLabelText('Perfil'), UserRole.Admin)
    expect(screen.getByText('2 usuários')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Perfil'), 'todos')
    await user.type(screen.getByLabelText('Buscar'), 'carlos')
    expect(screen.getByText('1 usuário')).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Buscar'))
    await user.type(screen.getByLabelText('Buscar'), 'ninguem-com-este-nome')
    expect(screen.getByText('Nenhum usuário encontrado')).toBeInTheDocument()
  })

  it('bloqueia o acesso de um prestador, que deixa de conseguir entrar, e depois libera', async () => {
    const user = await openUsers()

    await user.click(within(getRow('prestador@teste.com')).getByRole('button', { name: 'Bloquear' }))
    await user.click(within(screen.getByRole('dialog', { name: 'Bloquear acesso?' })).getByRole('button', { name: 'Bloquear' }))

    expect(await screen.findByText('Acesso de Carlos Mendes bloqueado.')).toBeInTheDocument()
    expect(userByEmail('prestador@teste.com')?.active).toBe(false)
    await expect(login({ email: 'prestador@teste.com', password: '123456', remember: false })).rejects.toThrow(
      'Seu acesso está bloqueado. Fale com o suporte da plataforma.',
    )
  })

  it('libera o acesso de um usuário bloqueado', async () => {
    const user = await openUsers()
    await user.click(within(getRow('prestador@teste.com')).getByRole('button', { name: 'Bloquear' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Bloquear' }))

    await user.click(await within(getRow('prestador@teste.com')).findByRole('button', { name: 'Desbloquear' }))

    expect(await screen.findByText('Acesso de Carlos Mendes liberado.')).toBeInTheDocument()
    expect(userByEmail('prestador@teste.com')?.active).toBe(true)
  })

  describe('novo administrador', () => {
    it('valida os campos', async () => {
      const user = await openUsers()

      await user.click(screen.getByRole('button', { name: 'Novo administrador' }))
      const dialog = screen.getByRole('dialog', { name: 'Novo administrador' })
      await user.click(within(dialog).getByRole('button', { name: 'Criar administrador' }))

      expect(within(dialog).getByText('Informe o nome completo.')).toBeInTheDocument()
      expect(within(dialog).getByText('Informe um e-mail válido.')).toBeInTheDocument()
      expect(within(dialog).getByText('A senha não atende aos requisitos.')).toBeInTheDocument()
    })

    it('cria um administrador que já consegue entrar no painel', async () => {
      const user = await openUsers()

      await user.click(screen.getByRole('button', { name: 'Novo administrador' }))
      const dialog = screen.getByRole('dialog', { name: 'Novo administrador' })
      await user.type(within(dialog).getByLabelText('Nome completo'), 'Bruno Gestor')
      await user.type(within(dialog).getByLabelText('E-mail'), 'bruno@exemplo.com')
      await user.type(within(dialog).getByLabelText('Senha inicial'), 'gestor2026')
      await user.click(within(dialog).getByRole('button', { name: 'Criar administrador' }))

      expect(await screen.findByText('Bruno Gestor agora é administrador.')).toBeInTheDocument()
      expect(userByEmail('bruno@exemplo.com')).toMatchObject({ role: UserRole.Admin, active: true })
      expect(userByEmail('bruno@exemplo.com')?.passwordHash).not.toBe('gestor2026')
      await expect(login({ email: 'bruno@exemplo.com', password: 'gestor2026', remember: false })).resolves.toMatchObject({
        role: UserRole.Admin,
      })
    })

    it('recusa e-mail já usado por outra conta', async () => {
      const user = await openUsers()

      await user.click(screen.getByRole('button', { name: 'Novo administrador' }))
      const dialog = screen.getByRole('dialog', { name: 'Novo administrador' })
      await user.type(within(dialog).getByLabelText('Nome completo'), 'Outra Pessoa')
      await user.type(within(dialog).getByLabelText('E-mail'), 'prestador@teste.com')
      await user.type(within(dialog).getByLabelText('Senha inicial'), 'senha1234')
      await user.click(within(dialog).getByRole('button', { name: 'Criar administrador' }))

      expect(await screen.findByText('Este e-mail já está em uso por outra conta.')).toBeInTheDocument()
      expect(screen.getByRole('dialog', { name: 'Novo administrador' })).toBeInTheDocument()
    })
  })

  it('remove o acesso de outro administrador', async () => {
    const user = await openUsers()

    await user.click(within(getRow('suporte@teste.com')).getByRole('button', { name: 'Remover acesso' }))
    await user.click(
      within(screen.getByRole('dialog', { name: 'Remover acesso administrativo?' })).getByRole('button', { name: 'Remover acesso' }),
    )

    expect(await screen.findByText('Acesso administrativo de Equipe de Suporte removido.')).toBeInTheDocument()
    expect(userByEmail('suporte@teste.com')).toBeUndefined()
  })
})
