import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp, signIn } from '../../../test/test-utils'

async function openSubscriptions() {
  await signIn('admin')
  const { user } = renderApp('/admin/assinaturas')
  await screen.findByText('16 prestadores encontrados')
  return user
}

const filters = () => screen.getByRole('group', { name: 'Filtrar por situação' })
const table = () => screen.getByRole('table', { name: 'Assinaturas dos prestadores' })

describe('Painel administrativo: assinaturas', () => {
  it('mostra a quantidade de prestadores em cada situação', async () => {
    await openSubscriptions()

    expect(within(filters()).getByRole('button', { name: /^Todas\s*16$/ })).toHaveAttribute('aria-pressed', 'true')
    expect(within(filters()).getByRole('button', { name: /^Vencida\s*2$/ })).toBeInTheDocument()
    expect(within(filters()).getByRole('button', { name: /^Período gratuito\s*2$/ })).toBeInTheDocument()
    expect(within(filters()).getByRole('button', { name: /^Pagamento pendente\s*1$/ })).toBeInTheDocument()
  })

  it('filtra por situação', async () => {
    const user = await openSubscriptions()

    await user.click(within(filters()).getByRole('button', { name: /^Vencida/ }))

    expect(await screen.findByText('2 prestadores encontrados')).toBeInTheDocument()
    expect(within(table()).getByText('Ana Paula Pinturas')).toBeInTheDocument()
    expect(within(table()).getByText('Marcos Lima')).toBeInTheDocument()
  })

  it('pesquisa pelo nome e mostra o estado vazio', async () => {
    const user = await openSubscriptions()

    await user.type(screen.getByLabelText('Buscar prestador'), 'garagem')
    expect(await screen.findByText('1 prestador encontrado')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Buscar prestador'), ' inexistente')
    expect(await screen.findByText('Nenhuma assinatura encontrada')).toBeInTheDocument()
  })
})
