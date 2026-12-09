import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readDatabase } from '../../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../../services/mocks/demoAccounts'
import { getSection, renderApp, signIn } from '../../../test/test-utils'

const savedServices = () => readDatabase().providers.find((provider) => provider.id === DEMO_PROVIDER_ID)?.services ?? []
const savedNames = () => savedServices().map((service) => service.name)

async function openServices() {
  await signIn('provider')
  const { user } = renderApp('/painel/servicos')
  await screen.findByRole('heading', { name: 'Meus serviços', level: 1 })
  return { user, section: getSection('Serviços oferecidos') }
}

describe('Painel do prestador: gerenciamento dos serviços', () => {
  it('lista os serviços cadastrados', async () => {
    const { section } = await openServices()

    for (const name of savedNames()) expect(within(section).getByText(name)).toBeInTheDocument()
    expect(within(section).getByText(`${savedNames().length}/20 serviços`)).toBeInTheDocument()
  })

  it('adiciona um novo serviço com descrição', async () => {
    const { user, section } = await openServices()

    await user.click(within(section).getByRole('button', { name: 'Adicionar serviço' }))
    await user.type(within(section).getByLabelText('Nome do serviço'), 'Instalação de ventilador de teto')
    await user.type(within(section).getByLabelText(/Descrição/), 'Com suporte e fiação.')
    await user.click(within(section).getByRole('button', { name: 'Salvar serviço' }))

    expect(await screen.findByText('Serviços atualizados.')).toBeInTheDocument()
    expect(await within(section).findByText('Instalação de ventilador de teto')).toBeInTheDocument()
    expect(savedServices()).toContainEqual({ name: 'Instalação de ventilador de teto', description: 'Com suporte e fiação.' })
  })

  it('não aceita serviço sem nome ou repetido', async () => {
    const { user, section } = await openServices()
    const [existing] = savedNames()

    await user.click(within(section).getByRole('button', { name: 'Adicionar serviço' }))
    await user.click(within(section).getByRole('button', { name: 'Salvar serviço' }))
    expect(within(section).getByText('Informe o nome do serviço.')).toBeInTheDocument()

    await user.type(within(section).getByLabelText('Nome do serviço'), existing.toUpperCase())
    await user.click(within(section).getByRole('button', { name: 'Salvar serviço' }))
    expect(within(section).getByText('Este serviço já está na lista.')).toBeInTheDocument()
    expect(savedNames().filter((name) => name === existing)).toHaveLength(1)
  })

  it('edita um serviço existente', async () => {
    const { user, section } = await openServices()
    const [first] = savedNames()

    await user.click(within(section).getByRole('button', { name: `Editar ${first}` }))
    const nameField = within(section).getByLabelText('Nome do serviço')
    expect(nameField).toHaveValue(first)
    await user.clear(nameField)
    await user.type(nameField, 'Troca de quadro e disjuntores')
    await user.click(within(section).getByRole('button', { name: 'Salvar serviço' }))

    expect(await within(section).findByText('Troca de quadro e disjuntores')).toBeInTheDocument()
    expect(savedNames()).toContain('Troca de quadro e disjuntores')
    expect(savedNames()).not.toContain(first)
  })

  it('remove um serviço após confirmação', async () => {
    const { user, section } = await openServices()
    const removed = savedNames()[1]

    await user.click(within(section).getByRole('button', { name: `Remover ${removed}` }))
    const dialog = screen.getByRole('dialog', { name: 'Remover serviço?' })
    expect(dialog).toHaveTextContent(removed)
    await user.click(within(dialog).getByRole('button', { name: 'Remover' }))

    expect(await screen.findByText('Serviços atualizados.')).toBeInTheDocument()
    expect(within(section).queryByText(removed)).not.toBeInTheDocument()
    expect(savedNames()).not.toContain(removed)
  })

  it('adiciona uma sugestão da categoria com um clique', async () => {
    const { user, section } = await openServices()

    await user.click(within(section).getByRole('button', { name: 'Laudo elétrico' }))

    expect(await screen.findByText('Serviços atualizados.')).toBeInTheDocument()
    expect(savedNames()).toContain('Laudo elétrico')
  })
})
