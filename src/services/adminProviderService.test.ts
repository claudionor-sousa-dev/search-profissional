import { describe, expect, it } from 'vitest'
import { signIn } from '../test/test-utils'
import { deleteProvider, listProviders, setProviderActive } from './adminProviderService'
import { AuthorizationError } from './errors'
import { readDatabase } from './mocks/database'
import { listSubscriptions } from './subscriptionService'

const ALL = { query: '', categoryId: '', status: 'todos' } as const

/**
 * A proteção das rotas só organiza a navegação: os serviços também precisam recusar
 * quem não tem permissão (como o backend fará).
 */
describe('restrições de acesso às operações administrativas', () => {
  it('recusa visitantes sem sessão', async () => {
    await expect(listProviders(ALL)).rejects.toBeInstanceOf(AuthorizationError)
  })

  it('recusa prestadores comuns e não altera nenhum cadastro', async () => {
    await signIn('provider')

    await expect(listProviders(ALL)).rejects.toBeInstanceOf(AuthorizationError)
    await expect(setProviderActive('p-02', false)).rejects.toBeInstanceOf(AuthorizationError)
    await expect(deleteProvider('p-02')).rejects.toBeInstanceOf(AuthorizationError)
    await expect(listSubscriptions({ query: '', status: 'todas' })).rejects.toBeInstanceOf(AuthorizationError)

    const provider = readDatabase().providers.find((item) => item.id === 'p-02')
    expect(provider?.active).toBe(true)
  })

  it('permite ao administrador', async () => {
    await signIn('admin')
    await expect(listProviders(ALL)).resolves.toHaveLength(16)
  })
})
