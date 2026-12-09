import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SubscriptionStatus } from '../../../interfaces/SubscriptionInterface'
import { readDatabase } from '../../../services/mocks/database'
import { currentPath, renderApp, signIn } from '../../../test/test-utils'

const providerByName = (name: string) => readDatabase().providers.find((provider) => provider.name === name)

async function openProviders(route = '/admin/prestadores') {
  await signIn('admin')
  const { user } = renderApp(route)
  await screen.findByText('16 prestadores encontrados')
  return user
}

const table = () => screen.getByRole('table', { name: 'Lista de prestadores' })
const rowCount = () => within(table()).getAllByRole('row').length - 1 // sem o cabeçalho

describe('Painel administrativo: prestadores', () => {
  it('lista todos os prestadores cadastrados', async () => {
    await openProviders()

    expect(rowCount()).toBe(16)
    expect(within(table()).getByRole('link', { name: 'Carlos Mendes' })).toHaveAttribute('href', '/admin/prestadores/p-01')
  })

  it('pesquisa por nome, e-mail ou cidade e guarda a busca na URL', async () => {
    const user = await openProviders()

    await user.type(screen.getByLabelText('Buscar'), 'carlos')

    expect(await screen.findByText('1 prestador encontrado')).toBeInTheDocument()
    expect(within(table()).getByText('Carlos Mendes')).toBeInTheDocument()
    expect(currentPath()).toBe('/admin/prestadores?busca=carlos')
  })

  it('filtra por situação e por categoria', async () => {
    const user = await openProviders()

    await user.selectOptions(screen.getByLabelText('Situação'), 'inativos')
    expect(await screen.findByText('3 prestadores encontrados')).toBeInTheDocument()
    for (const name of ['Ana Paula Pinturas', 'Marcos Lima', 'Verde Vivo Paisagismo']) {
      expect(within(table()).getByText(name)).toBeInTheDocument()
    }

    await user.selectOptions(screen.getByLabelText('Situação'), 'todos')
    await user.selectOptions(screen.getByLabelText('Categoria'), 'cat-eletricista')
    expect(await screen.findByText('2 prestadores encontrados')).toBeInTheDocument()
    expect(currentPath()).toBe('/admin/prestadores?categoria=cat-eletricista')
  })

  it('aplica os filtros vindos da URL', async () => {
    await signIn('admin')
    renderApp('/admin/prestadores?situacao=inativos')

    expect(await screen.findByText('3 prestadores encontrados')).toBeInTheDocument()
    expect(screen.getByLabelText('Situação')).toHaveValue('inativos')
  })

  it('mostra o estado vazio e permite limpar os filtros', async () => {
    const user = await openProviders()

    await user.type(screen.getByLabelText('Buscar'), 'nenhum-prestador-com-este-nome')
    expect(await screen.findByText('Nenhum prestador encontrado')).toBeInTheDocument()
    expect(screen.getByText('Tente outros termos ou limpe os filtros.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(await screen.findByText('16 prestadores encontrados')).toBeInTheDocument()
    expect(screen.getByLabelText('Buscar')).toHaveValue('')
  })

  it('desativa um perfil após confirmação', async () => {
    const user = await openProviders()

    await user.click(screen.getByRole('button', { name: 'Desativar Carlos Mendes' }))
    const dialog = screen.getByRole('dialog', { name: 'Desativar perfil?' })
    await user.click(within(dialog).getByRole('button', { name: 'Desativar perfil' }))

    expect(await screen.findByText('Carlos Mendes foi desativado.')).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Ativar Carlos Mendes' })).toBeInTheDocument()
    expect(providerByName('Carlos Mendes')?.active).toBe(false)
  })

  it('ativa um perfil que ainda não usou o período gratuito, iniciando o teste', async () => {
    const user = await openProviders()

    await user.click(screen.getByRole('button', { name: 'Ativar Verde Vivo Paisagismo' }))

    expect(await screen.findByText('Verde Vivo Paisagismo foi ativado.')).toBeInTheDocument()
    const provider = providerByName('Verde Vivo Paisagismo')
    expect(provider?.active).toBe(true)
    expect(readDatabase().subscriptions.find((item) => item.providerId === provider?.id)?.status).toBe(SubscriptionStatus.Trial)
  })

  it('não ativa um perfil sem período gratuito nem assinatura, e informa o motivo', async () => {
    const user = await openProviders()

    await user.click(screen.getByRole('button', { name: 'Ativar Ana Paula Pinturas' }))

    expect(
      await screen.findByText('O período gratuito já foi utilizado. Assine o Plano Profissional para ativar o perfil novamente.'),
    ).toBeInTheDocument()
    expect(providerByName('Ana Paula Pinturas')?.active).toBe(false)
  })
})
