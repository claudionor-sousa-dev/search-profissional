import { UserRole, type NewAdminInput, type UserAccount, type UserSummary } from '../interfaces/UserInterface'
import { createId, hashPassword } from '../utils/crypto'
import { isValidPassword, normalizeEmail } from '../utils/validators'
import { ServiceError } from './errors'
import { requireUser } from './mocks/authorization'
import { readDatabase, writeDatabase, type MockDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'
import { assertEmailAvailable } from './mocks/providerRepository'

/** Gerenciamento de usuários e permissões administrativas — exclusivo do administrador. */

function toSummary({ passwordHash, ...user }: UserAccount): UserSummary {
  return { ...user, hasPassword: passwordHash !== null }
}

function findUser(db: Readonly<MockDatabase>, id: string): UserAccount {
  const user = db.users.find((item) => item.id === id)
  if (!user) throw new ServiceError('Usuário não encontrado.')
  return user
}

const activeAdminCount = (db: Readonly<MockDatabase>) =>
  db.users.filter((user) => user.role === UserRole.Admin && user.active).length

export function listUsers(): Promise<UserSummary[]> {
  return simulateRequest(() => {
    requireUser('users:manage')
    return readDatabase()
      .users.map(toSummary)
      .sort((a, b) => (a.role === b.role ? a.name.localeCompare(b.name, 'pt-BR') : a.role === UserRole.Admin ? -1 : 1))
  })
}

/** Cria um administrador. Só é possível pelo painel administrativo, nunca por prestadores. */
export async function createAdmin({ name, email, password }: NewAdminInput): Promise<UserSummary> {
  if (!isValidPassword(password)) throw new ServiceError('A senha não atende aos requisitos mínimos.')
  const passwordHash = await hashPassword(password)

  return simulateRequest(() => {
    requireUser('admins:manage')
    if (name.trim().length < 3) throw new ServiceError('Informe o nome completo.')
    return writeDatabase((db) => {
      assertEmailAvailable(db, email, null)
      const user: UserAccount = {
        id: createId('u-'),
        name: name.trim(),
        email: normalizeEmail(email),
        role: UserRole.Admin,
        providerId: null,
        passwordHash,
        active: true,
        createdAt: new Date().toISOString(),
        lastLoginAt: null,
      }
      db.users.push(user)
      return toSummary(user)
    })
  }, 600)
}

/** Bloqueia ou libera o acesso de um usuário. */
export function setUserActive(id: string, active: boolean): Promise<UserSummary> {
  return simulateRequest(() => {
    const current = requireUser('users:manage')
    if (id === current.id) throw new ServiceError('Você não pode bloquear a sua própria conta.')
    return writeDatabase((db) => {
      const user = findUser(db, id)
      if (!active && user.role === UserRole.Admin && user.active && activeAdminCount(db) <= 1) {
        throw new ServiceError('A plataforma precisa de pelo menos um administrador ativo.')
      }
      user.active = active
      return toSummary(user)
    })
  })
}

/** Remove o acesso administrativo (exclui a conta de administrador). */
export function removeAdmin(id: string): Promise<void> {
  return simulateRequest(() => {
    const current = requireUser('admins:manage')
    if (id === current.id) throw new ServiceError('Você não pode remover o seu próprio acesso.')
    writeDatabase((db) => {
      const user = findUser(db, id)
      if (user.role !== UserRole.Admin) throw new ServiceError('Este usuário não é administrador.')
      if (user.active && activeAdminCount(db) <= 1) {
        throw new ServiceError('A plataforma precisa de pelo menos um administrador ativo.')
      }
      db.users = db.users.filter((item) => item.id !== id)
    })
  }, 500)
}
