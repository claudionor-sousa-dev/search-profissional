import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readDatabase } from '../../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../../services/mocks/demoAccounts'
import { getSection, renderApp, signIn } from '../../../test/test-utils'

const demoActive = () => readDatabase().providers.find((provider) => provider.id === DEMO_PROVIDER_ID)?.active

async function openSubscription() {
  await signIn('provider')
  const { user } = renderApp('/painel/assinatura')
  await screen.findByRole('heading', { name: 'Minha assinatura', level: 1 })
  return user
}

/** Situação exibida no cartão "Situação da assinatura". */
const statusCard = () => getSection('Situação da assinatura')

describe('Painel do prestador: minha assinatura', () => {
  it('mostra o período gratuito em andamento e o valor do plano', async () => {
    await openSubscription()

    expect(within(statusCard()).getByText('Período gratuito', { selector: 'dd' })).toBeInTheDocument()
    expect(within(statusCard()).getByText(/R\$\s19,99 \/ mês/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Assinar agora' })).toBeEnabled()
  })

  it('assinar cria apenas um pedido pendente; só a confirmação do gateway ativa a assinatura', async () => {
    const user = await openSubscription()

    await user.click(screen.getByRole('button', { name: 'Assinar agora' }))

    expect(await screen.findByText('Pedido de assinatura criado. Aguardando a confirmação do pagamento.')).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Aguardando confirmação do pagamento' })).toBeDisabled()
    expect(within(statusCard()).getByText('Pagamento pendente')).toBeInTheDocument()
    expect(within(statusCard()).queryByText('Ativa')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Aprovar pagamento' }))

    expect(await screen.findByText('Sua assinatura está ativa! Seu perfil está disponível para os clientes.')).toBeInTheDocument()
    await waitFor(() => expect(within(statusCard()).getByText('Ativa')).toBeInTheDocument())
    expect(within(statusCard()).getByText('Automática, todo mês')).toBeInTheDocument()
  })

  it('cancela e retoma a renovação mantendo o perfil público até o vencimento', async () => {
    const user = await openSubscription()
    await user.click(screen.getByRole('button', { name: 'Assinar agora' }))
    await user.click(await screen.findByRole('button', { name: 'Aprovar pagamento' }))
    await user.click(await screen.findByRole('button', { name: 'Cancelar renovação' }))

    const dialog = screen.getByRole('dialog', { name: 'Cancelar a renovação?' })
    expect(dialog).toHaveTextContent('Seus dados, serviços e fotos não serão excluídos.')
    await user.click(within(dialog).getByRole('button', { name: 'Cancelar renovação' }))

    await waitFor(() => expect(within(statusCard()).getByText('Cancelada', { selector: 'dd' })).toBeInTheDocument())
    expect(demoActive()).toBe(true)

    await user.click(screen.getByRole('button', { name: 'Retomar renovação' }))
    expect(await screen.findByText('Renovação mensal retomada.')).toBeInTheDocument()
    await waitFor(() => expect(within(statusCard()).getByText('Automática, todo mês')).toBeInTheDocument())
  })

  it('ao fim do período gratuito sem assinatura, o perfil sai do ar', async () => {
    const user = await openSubscription()

    await user.click(screen.getByRole('button', { name: 'Encerrar período gratuito agora' }))

    await waitFor(() => expect(within(statusCard()).getByText('Vencida')).toBeInTheDocument())
    expect(demoActive()).toBe(false)
  })
})
