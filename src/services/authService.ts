import type { LoginCredentials, Session } from '../interfaces/AuthInterface'
import type { AuthUser, UserAccount } from '../interfaces/UserInterface'
import { createId, hashPassword } from '../utils/crypto'
import { normalizeEmail } from '../utils/validators'
import { AuthorizationError, ServiceError } from './errors'
import { requireUser } from './mocks/authorization'
import { readDatabase, writeDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'
import { clearSession, saveSession } from './session'

/**
 * Autenticação SIMULADA, apenas para demonstrar os níveis de acesso.
 * Quando o backend existir, `login` enviará as credenciais à API e guardará o token
 * retornado; nada aqui deve ser considerado segurança real.
 */

const REMEMBER_DURATION_MS = 30 * 24 * 60 * 60 * 1000
const SESSION_DURATION_MS = 12 * 60 * 60 * 1000

export function toAuthUser(user: UserAccount): AuthUser {
  return { id: user.id, name: user.name, email: user.email, role: user.role, providerId: user.providerId }
}

export async function login({ email, password, remember }: LoginCredentials): Promise<AuthUser> {
  const passwordHash = await hashPassword(password)

  return simulateRequest(() => {
    const user = readDatabase().users.find((item) => item.email === normalizeEmail(email))
    // Mesma mensagem para e-mail inexistente e senha errada, para não revelar contas.
    if (!user || !user.passwordHash || user.passwordHash !== passwordHash) {
      throw new ServiceError('E-mail ou senha incorretos.')
    }
    if (!user.active) {
      throw new ServiceError('Seu acesso está bloqueado. Fale com o suporte da plataforma.')
    }

    writeDatabase((db) => {
      const stored = db.users.find((item) => item.id === user.id)
      if (stored) stored.lastLoginAt = new Date().toISOString()
    })

    const authUser = toAuthUser(user)
    const session: Session = {
      token: createId('demo-'),
      user: authUser,
      expiresAt: new Date(Date.now() + (remember ? REMEMBER_DURATION_MS : SESSION_DURATION_MS)).toISOString(),
    }
    saveSession(session, remember)
    return authUser
  }, 600)
}

export function logout() {
  clearSession({ byUser: true })
}

/** Simula o envio do e-mail de recuperação (sempre responde igual, para não revelar contas). */
export function requestPasswordReset(email: string): Promise<void> {
  void email
  return simulateRequest(() => undefined, 800)
}

/** Troca a senha do usuário autenticado. */
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  const [currentHash, newHash] = await Promise.all([hashPassword(currentPassword), hashPassword(newPassword)])

  return simulateRequest(() => {
    const user = requireUser()
    if (user.passwordHash !== currentHash) throw new AuthorizationError('A senha atual está incorreta.')
    writeDatabase((db) => {
      const stored = db.users.find((item) => item.id === user.id)
      if (stored) stored.passwordHash = newHash
    })
  }, 600)
}
