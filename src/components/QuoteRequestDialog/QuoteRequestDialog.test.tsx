import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readDatabase } from '../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../services/mocks/demoAccounts'
import { renderApp } from '../../test/test-utils'

const demoSlug = () => readDatabase().providers.find((provider) => provider.id === DEMO_PROVIDER_ID)?.slug ?? ''
const demoRequests = () => readDatabase().quoteRequests.filter((request) => request.providerId === DEMO_PROVIDER_ID)

async function openQuoteDialog() {
  const { user } = renderApp(`/profissional/${demoSlug()}`)
  const [button] = await screen.findAllByRole('button', { name: 'Solicitar orçamento' })
  await user.click(button)
  return { user, dialog: screen.getByRole('dialog', { name: 'Solicitar orçamento a Carlos Mendes' }) }
}

describe('Solicitação de orçamento no perfil público', () => {
  it('valida os campos e leva o foco ao primeiro erro', async () => {
    const { user, dialog } = await openQuoteDialog()
    const before = demoRequests().length

    expect(within(dialog).getByLabelText('Cidade')).toHaveValue('São Paulo')
    await user.click(within(dialog).getByRole('button', { name: 'Enviar solicitação' }))

    expect(within(dialog).getByText('Informe seu nome.')).toBeInTheDocument()
    expect(within(dialog).getByText('Escolha o serviço desejado.')).toBeInTheDocument()
    expect(within(dialog).getByText('Informe o bairro.')).toBeInTheDocument()
    expect(within(dialog).getByText('Informe um celular válido com DDD.')).toBeInTheDocument()
    expect(within(dialog).getByText('Escolha o prazo desejado.')).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Seu nome')).toHaveFocus()

    await user.type(within(dialog).getByLabelText(/Telefone/), '1234')
    expect(within(dialog).getByText('Informe um telefone válido com DDD.')).toBeInTheDocument()
    expect(demoRequests()).toHaveLength(before)
  })

  it('envia o pedido, confirma e mantém o contato direto pelo WhatsApp', async () => {
    const { user, dialog } = await openQuoteDialog()
    const before = demoRequests().length

    await user.type(within(dialog).getByLabelText('Seu nome'), 'Cliente Teste')
    await user.selectOptions(within(dialog).getByLabelText('Serviço'), 'Iluminação e luminárias')
    await user.type(
      within(dialog).getByLabelText('Descreva o que você precisa'),
      'Quero instalar spots de LED na sala e no corredor.',
    )
    await user.type(within(dialog).getByLabelText('Bairro'), 'Vila Nova')
    await user.type(within(dialog).getByLabelText('WhatsApp'), '11987654321')
    expect(within(dialog).getByLabelText('WhatsApp')).toHaveValue('(11) 98765-4321')
    await user.selectOptions(within(dialog).getByLabelText('Prazo'), 'esta-semana')
    await user.click(within(dialog).getByRole('button', { name: 'Enviar solicitação' }))

    const confirmation = await within(dialog).findByText('Solicitação enviada!')
    const status = confirmation.closest('[role="status"]')
    expect(status).toHaveTextContent('(11) 98765-4321')
    expect(status).toHaveTextContent('Iluminação e luminárias')
    expect(status).toHaveTextContent('Vila Nova, São Paulo')
    expect(within(dialog).getByRole('link', { name: /Conversar no WhatsApp agora/ })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/5511900000101'),
    )

    expect(demoRequests()).toHaveLength(before + 1)
    expect(demoRequests().find((request) => request.clientName === 'Cliente Teste')).toMatchObject({
      status: 'nova',
      deadline: 'esta-semana',
      neighborhood: 'Vila Nova',
    })

    await user.click(within(dialog).getByRole('button', { name: 'Concluir' }))
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'))
  })

  it('preserva o botão de WhatsApp no perfil', async () => {
    renderApp(`/profissional/${demoSlug()}`)
    const links = await screen.findAllByRole('link', { name: /Conversar no WhatsApp/ })
    expect(links.every((link) => link.getAttribute('href')?.startsWith('https://wa.me/5511900000101'))).toBe(true)
  })
})
