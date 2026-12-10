import { cleanup, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readDatabase, writeDatabase } from '../../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../../services/mocks/demoAccounts'
import { currentPath, renderApp, signIn } from '../../../test/test-utils'
import { getProviderDisplayName } from '../../../utils/providerMapper'

const demo = () => {
  const provider = readDatabase().providers.find((item) => item.id === DEMO_PROVIDER_ID)
  if (!provider) throw new Error('Prestador de demonstração não encontrado.')
  return provider
}

/** Coloca a conta de demonstração (perfil público ativo) na fila de análise. */
function queueDemo() {
  writeDatabase((db) => {
    const provider = db.providers.find((item) => item.id === DEMO_PROVIDER_ID)
    if (provider) provider.verification = { ...provider.verification, status: 'em-analise', requestedAt: new Date().toISOString() }
  })
  return getProviderDisplayName(demo())
}

async function openVerifications(route = '/admin/verificacoes') {
  await signIn('admin')
  const { user } = renderApp(route)
  await screen.findByRole('heading', { name: 'Verificações', level: 1 })
  return user
}

describe('Admin: verificações', () => {
  it('lista os pedidos em análise por padrão, com os dados a conferir', async () => {
    await openVerifications()
    const pending = readDatabase().providers.filter((provider) => provider.verification.status === 'em-analise')

    expect(screen.getByRole('radio', { name: 'Em análise' })).toBeChecked()
    expect(await screen.findAllByRole('article')).toHaveLength(pending.length)
    for (const provider of pending) {
      const card = screen.getByRole('article', { name: getProviderDisplayName(provider) })
      expect(within(card).getByText(provider.document)).toBeInTheDocument()
    }
  })

  it('CA-02: aprovar tira o pedido da fila e mostra o selo no perfil público', async () => {
    const name = queueDemo()
    const user = await openVerifications()

    await user.click(await screen.findByRole('button', { name: `Aprovar ${name}` }))
    await user.click(within(screen.getByRole('dialog', { name: 'Aprovar a verificação?' })).getByRole('button', { name: 'Aprovar' }))

    expect(await screen.findByText(`${name} agora exibe o selo Perfil verificado.`)).toBeInTheDocument()
    expect(screen.queryByRole('article', { name })).not.toBeInTheDocument()
    expect(demo().verification).toMatchObject({ status: 'verificado', reviewedBy: { name: 'Ana Administradora' } })

    cleanup()
    renderApp(`/profissional/${demo().slug}`)
    await screen.findByRole('heading', { level: 1, name })
    expect(screen.getByText('Perfil verificado')).toBeInTheDocument()
  })

  it('CA-03: exige o motivo para rejeitar e o registra para o prestador', async () => {
    const name = queueDemo()
    const user = await openVerifications()

    await user.click(await screen.findByRole('button', { name: `Rejeitar ${name}` }))
    const dialog = screen.getByRole('dialog', { name: `Rejeitar a verificação de ${name}` })
    await user.type(within(dialog).getByLabelText('Motivo'), 'curto')
    await user.click(within(dialog).getByRole('button', { name: 'Rejeitar pedido' }))

    expect(within(dialog).getByText('Explique o motivo com pelo menos 10 caracteres.')).toBeInTheDocument()
    expect(demo().verification.status).toBe('em-analise')

    await user.type(within(dialog).getByLabelText('Motivo'), ': o CPF não confere com o nome.')
    await user.click(within(dialog).getByRole('button', { name: 'Rejeitar pedido' }))

    expect(await screen.findByText(`Pedido de ${name} rejeitado.`)).toBeInTheDocument()
    expect(demo().verification).toMatchObject({ status: 'rejeitado', rejectionReason: 'curto: o CPF não confere com o nome.' })
  })

  it('mostra os rejeitados com o motivo e guarda o filtro na URL', async () => {
    const user = await openVerifications()

    await user.click(screen.getByRole('radio', { name: 'Rejeitados' }))

    const rejected = readDatabase().providers.filter((provider) => provider.verification.status === 'rejeitado')
    // A lista anterior continua na tela até a nova chegar: espera o conteúdo do novo filtro.
    expect(await screen.findByText(rejected[0].verification.rejectionReason ?? '')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(rejected.length)
    expect(currentPath()).toBe('/admin/verificacoes?situacao=rejeitado')
    expect(screen.queryByRole('button', { name: /^Aprovar/ })).not.toBeInTheDocument()
  })

  it('mostra o estado vazio quando não há pedidos', async () => {
    writeDatabase((db) => {
      for (const provider of db.providers) {
        if (provider.verification.status === 'em-analise') provider.verification.status = 'nao-solicitada'
      }
    })
    await openVerifications()

    expect(await screen.findByText('Nenhum pedido aguardando análise.')).toBeInTheDocument()
  })

  it('não fica acessível ao prestador', async () => {
    await signIn('provider')
    renderApp('/admin/verificacoes')

    expect(await screen.findByRole('heading', { name: 'Você não tem permissão para acessar esta área' })).toBeInTheDocument()
  })
})
