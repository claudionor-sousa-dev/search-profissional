import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readDatabase } from '../../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../../services/mocks/demoAccounts'
import { getSection, renderApp, signIn } from '../../../test/test-utils'
import { formatLocation, formatPhone } from '../../../utils/format'

const demoAccount = () => readDatabase().providers.find((provider) => provider.id === DEMO_PROVIDER_ID)

describe('Painel do prestador: visão geral', () => {
  it('mostra o carregamento e depois os dados do prestador autenticado', async () => {
    await signIn('provider')
    renderApp('/painel')

    expect(await screen.findByText('Carregando seu painel…')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Olá, Carlos!' })).toBeInTheDocument()

    const account = demoAccount()
    const summary = getSection('Resumo do cadastro')
    expect(within(summary).getByText(account?.name ?? '')).toBeInTheDocument()
    expect(within(summary).getByText(account?.specialty ?? '')).toBeInTheDocument()
    expect(within(summary).getByText('Eletricista')).toBeInTheDocument()
    expect(within(summary).getByText(formatLocation(account?.location ?? { city: '', state: '' }))).toBeInTheDocument()
    expect(within(summary).getAllByText(formatPhone(account?.whatsapp ?? '')).length).toBeGreaterThan(0)
    expect(within(summary).getByText(`${account?.services.length} serviços`)).toBeInTheDocument()
  })

  it('mostra que o perfil está ativo e quantos dias restam do período gratuito', async () => {
    await signIn('provider')
    renderApp('/painel')

    await screen.findByRole('heading', { name: 'Olá, Carlos!' })
    expect(screen.getByRole('heading', { name: /Status do perfil:\s*Ativo/ })).toBeInTheDocument()
    // Conta de demonstração: período gratuito iniciado há pouco mais de um dia.
    expect(screen.getAllByText(/Restam 2 dias/).length).toBeGreaterThan(0)
    expect(screen.getByRole('switch', { name: 'Perfil visível para os clientes' })).toBeChecked()
  })
})
