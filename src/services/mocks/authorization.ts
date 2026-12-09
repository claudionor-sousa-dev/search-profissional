import { hasPermission, type Permission } from '../../config/permissions'
import type { UserAccount } from '../../interfaces/UserInterface'
import { AuthorizationError } from '../errors'
import { getSession, clearSession } from '../session'
import { readDatabase } from './database'

/**
 * Simula a checagem que o backend fará em cada requisição: confere a sessão,
 * se o usuário ainda existe e está ativo e, opcionalmente, uma permissão.
 */
export function requireUser(permission?: Permission): UserAccount {
  const session = getSession()
  if (!session) throw new AuthorizationError('Sua sessão expirou. Entre novamente.')

  const user = readDatabase().users.find((item) => item.id === session.user.id)
  if (!user || !user.active) {
    clearSession()
    throw new AuthorizationError('Seu acesso não está mais disponível. Entre novamente.')
  }
  if (permission && !hasPermission(user, permission)) throw new AuthorizationError()
  return user
}

/** Prestador autenticado: o id do próprio cadastro e quem está agindo (para o histórico). */
export function requireOwnProvider(): { providerId: string; actor: { id: string; name: string } } {
  const user = requireUser('own-profile:manage')
  if (!user.providerId) throw new AuthorizationError('Nenhum cadastro de prestador vinculado a esta conta.')
  return { providerId: user.providerId, actor: { id: user.id, name: user.name } }
}
