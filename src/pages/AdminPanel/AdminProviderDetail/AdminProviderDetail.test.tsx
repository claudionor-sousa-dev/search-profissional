import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SubscriptionStatus } from '../../../interfaces/SubscriptionInterface'
import { readDatabase } from '../../../services/mocks/database'
import { getSection, renderApp, signIn } from '../../../test/test-utils'

const TRIAL_EXPIRED_ID = 'p-07' // Ana Paula Pinturas
const NOT_STARTED_ID = 'p-13' // Verde Vivo Paisagismo

async function openDetail(id: string) {
  await signIn('admin')
  const { user } = renderApp(`/admin/prestadores/${id}`)
  await screen.findByRole('button', { name: 'Conceder dias gratuitos' })
  return user
}

describe('Painel administrativo: período gratuito adicional', () => {
  it('concede dias extras com motivo e registra quem concedeu', async () => {
    const user = await openDetail(TRIAL_EXPIRED_ID)
    const card = getSection('Assinatura')
    expect(within(card).getByText('Vencida')).toBeInTheDocument()

    await user.click(within(card).getByRole('button', { name: 'Conceder dias gratuitos' }))
    const dialog = screen.getByRole('dialog', { name: 'Conceder período gratuito adicional' })
    await user.selectOptions(within(dialog).getByLabelText('Dias adicionais'), '7')
    await user.type(within(dialog).getByLabelText('Motivo'), 'Instabilidade na plataforma')
    await user.click(within(dialog).getByRole('button', { name: 'Conceder dias' }))

    expect(await screen.findByText('7 dias gratuitos concedidos a Ana Paula Pinturas.')).toBeInTheDocument()
    await waitFor(() => expect(within(getSection('Assinatura')).getByText('Período gratuito')).toBeInTheDocument())
    expect(within(getSection('Assinatura')).getByText(/7 dias gratuitos concedidos\. Motivo: Instabilidade na plataforma/)).toBeInTheDocument()

    const subscription = readDatabase().subscriptions.find((item) => item.providerId === TRIAL_EXPIRED_ID)
    expect(subscription?.status).toBe(SubscriptionStatus.Trial)
    const event = readDatabase().subscriptionEvents.find((item) => item.providerId === TRIAL_EXPIRED_ID && item.type === 'trial_extended')
    expect(event?.actorName).toBe('Ana Administradora')
  })

  it('exige o motivo da concessão', async () => {
    const user = await openDetail(TRIAL_EXPIRED_ID)

    await user.click(screen.getByRole('button', { name: 'Conceder dias gratuitos' }))
    await user.click(screen.getByRole('button', { name: 'Conceder dias' }))

    expect(screen.getByText('Descreva o motivo da concessão (ele fica registrado no histórico).')).toBeInTheDocument()
    expect(readDatabase().subscriptions.find((item) => item.providerId === TRIAL_EXPIRED_ID)?.status).toBe(SubscriptionStatus.Expired)
  })

  it('não permite conceder dias antes de o período gratuito começar', async () => {
    await openDetail(NOT_STARTED_ID)

    expect(screen.getByRole('button', { name: 'Conceder dias gratuitos' })).toBeDisabled()
    expect(screen.getByText('O período gratuito começa quando o perfil é ativado pela primeira vez.')).toBeInTheDocument()
  })
})

describe('Painel administrativo: edição do cadastro do prestador', () => {
  const DEMO_ID = 'p-01' // Carlos Mendes
  const providerById = (id: string) => readDatabase().providers.find((provider) => provider.id === id)
  const categoryId = (name: string) => readDatabase().categories.find((category) => category.name === name)?.id

  it('altera os dados cadastrais, inclusive o e-mail de acesso', async () => {
    const user = await openDetail(DEMO_ID)
    const contact = getSection('Contato')
    const email = within(contact).getByLabelText('E-mail de acesso')

    await user.clear(email)
    await user.type(email, 'carlos.novo@exemplo.com')
    await user.clear(screen.getByLabelText('Especialidade'))
    await user.type(screen.getByLabelText('Especialidade'), 'Eletricista industrial')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(await screen.findByText('Cadastro atualizado.')).toBeInTheDocument()
    expect(providerById(DEMO_ID)).toMatchObject({ email: 'carlos.novo@exemplo.com', specialty: 'Eletricista industrial' })
    expect(getSection('Resumo')).toHaveTextContent('carlos.novo@exemplo.com')
  })

  it('não salva um e-mail inválido', async () => {
    const user = await openDetail(DEMO_ID)
    const email = within(getSection('Contato')).getByLabelText('E-mail de acesso')

    await user.clear(email)
    await user.type(email, 'sem-arroba')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(await screen.findByText('Informe um e-mail válido.')).toBeInTheDocument()
    expect(providerById(DEMO_ID)?.email).toBe('prestador@teste.com')
  })

  it('troca a categoria principal e adiciona categorias extras', async () => {
    const user = await openDetail(DEMO_ID)
    const section = getSection('Categorias')
    const save = within(section).getByRole('button', { name: 'Salvar categorias' })
    expect(save).toBeDisabled()

    await user.selectOptions(within(section).getByLabelText('Categoria principal'), categoryId('Pintor') ?? '')
    const gardener = within(section).getByRole('button', { name: 'Jardineiro' })
    await user.click(gardener)
    expect(gardener).toHaveAttribute('aria-pressed', 'true')
    await user.click(save)

    expect(await screen.findByText('Categorias atualizadas.')).toBeInTheDocument()
    expect(providerById(DEMO_ID)).toMatchObject({
      categoryId: categoryId('Pintor'),
      additionalCategoryIds: expect.arrayContaining([categoryId('Jardineiro')]) as unknown,
    })
    await waitFor(() => expect(save).toBeDisabled())
  })

  it('remove e devolve o destaque na página inicial', async () => {
    const user = await openDetail(DEMO_ID)
    const featured = screen.getByRole('switch', { name: 'Destaque na página inicial' })
    expect(featured).toBeChecked()

    await user.click(featured)
    expect(await screen.findByText('Destaque removido.')).toBeInTheDocument()
    expect(providerById(DEMO_ID)?.featured).toBe(false)

    await user.click(screen.getByRole('switch', { name: 'Destaque na página inicial' }))
    expect(await screen.findByText('Prestador destacado.')).toBeInTheDocument()
    expect(providerById(DEMO_ID)?.featured).toBe(true)
  })

  it('desativa após confirmação e reativa o perfil', async () => {
    const user = await openDetail(DEMO_ID)

    await user.click(screen.getByRole('button', { name: 'Desativar' }))
    const dialog = screen.getByRole('dialog', { name: 'Desativar perfil?' })
    expect(dialog).toHaveTextContent('O perfil de Carlos Mendes deixará de aparecer para os clientes')
    await user.click(within(dialog).getByRole('button', { name: 'Desativar perfil' }))

    expect(await screen.findByText('Perfil desativado.')).toBeInTheDocument()
    expect(providerById(DEMO_ID)?.active).toBe(false)
    expect(screen.queryByRole('link', { name: /Perfil público/ })).not.toBeInTheDocument()

    await user.click(await screen.findByRole('button', { name: 'Ativar perfil' }))
    expect(await screen.findByText('Perfil ativado.')).toBeInTheDocument()
    expect(providerById(DEMO_ID)?.active).toBe(true)
  })

  it('exclui o cadastro após confirmação e volta para a lista', async () => {
    const user = await openDetail(NOT_STARTED_ID)

    await user.click(screen.getByRole('button', { name: 'Excluir' }))
    const dialog = screen.getByRole('dialog', { name: 'Excluir cadastro?' })
    expect(dialog).toHaveTextContent('Esta ação não pode ser desfeita.')
    await user.click(within(dialog).getByRole('button', { name: 'Excluir cadastro' }))

    expect(await screen.findByText('O cadastro de Verde Vivo Paisagismo foi excluído.')).toBeInTheDocument()
    await waitFor(() => expect(window.location.pathname).toBe('/admin/prestadores'))
    expect(providerById(NOT_STARTED_ID)).toBeUndefined()
  })

  it('informa quando o cadastro não existe', async () => {
    await signIn('admin')
    renderApp('/admin/prestadores/p-inexistente')

    expect(await screen.findByRole('heading', { name: 'Prestador não encontrado' })).toBeInTheDocument()
    expect(screen.getByText('Este cadastro não existe ou foi excluído.')).toBeInTheDocument()
  })
})

describe('Painel administrativo: verificação no detalhe do prestador', () => {
  it('mostra o status da verificação e leva à fila de análise', async () => {
    const pending = readDatabase().providers.find((provider) => provider.verification.status === 'em-analise')
    if (!pending) throw new Error('Nenhum pedido em análise na base de demonstração.')
    const user = await openDetail(pending.id)
    const summary = getSection('Resumo')

    expect(within(summary).getByText('Em análise')).toBeInTheDocument()
    await user.click(within(summary).getByRole('link', { name: 'Analisar pedido' }))

    expect(await screen.findByRole('heading', { name: 'Verificações', level: 1 })).toBeInTheDocument()
  })
})
