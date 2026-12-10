import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readDatabase, writeDatabase } from '../../../services/mocks/database'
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

describe('Painel do prestador: verificação do perfil', () => {
  async function openOverview() {
    await signIn('provider')
    const { user } = renderApp('/painel')
    await screen.findByRole('heading', { name: 'Verificação do perfil' })
    const section = getSection('Verificação do perfil')
    return { user, section }
  }

  it('CA-01: confirma os dados cadastrados e envia o pedido para análise', async () => {
    const { user, section } = await openOverview()
    expect(within(section).getByText('Não solicitada')).toBeInTheDocument()

    await user.click(within(section).getByRole('button', { name: 'Solicitar verificação' }))
    const dialog = screen.getByRole('dialog', { name: 'Confirme seus dados' })
    expect(within(dialog).getByText(demoAccount()?.document ?? '')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Confirmar e enviar' }))

    expect(await within(section).findByText('Em análise')).toBeInTheDocument()
    expect(within(section).getByText(/A equipe está conferindo seus dados/)).toBeInTheDocument()
    expect(demoAccount()?.verification.status).toBe('em-analise')
  })

  it('CA-04: mostra o motivo da rejeição e permite solicitar de novo', async () => {
    writeDatabase((db) => {
      const demo = db.providers.find((provider) => provider.id === DEMO_PROVIDER_ID)
      if (demo) {
        demo.verification = {
          status: 'rejeitado',
          requestedAt: new Date().toISOString(),
          reviewedAt: new Date().toISOString(),
          reviewedBy: { id: 'u-admin', name: 'Ana Administradora' },
          rejectionReason: 'O CPF informado não confere com o nome do cadastro.',
        }
      }
    })
    const { user, section } = await openOverview()

    expect(within(section).getByText('O CPF informado não confere com o nome do cadastro.')).toBeInTheDocument()
    await user.click(within(section).getByRole('button', { name: 'Solicitar novamente' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar e enviar' }))

    expect(await within(section).findByText('Em análise')).toBeInTheDocument()
  })

  it('orienta a completar o cadastro quando falta o CPF/CNPJ', async () => {
    writeDatabase((db) => {
      const demo = db.providers.find((provider) => provider.id === DEMO_PROVIDER_ID)
      if (demo) demo.document = ''
    })
    const { section } = await openOverview()

    expect(within(section).queryByRole('button', { name: 'Solicitar verificação' })).not.toBeInTheDocument()
    expect(within(section).getByRole('link', { name: 'Editar perfil' })).toBeInTheDocument()
  })
})
