/**
 * Perfis de acesso. Objeto constante (em vez de enum) por causa da opção
 * `erasableSyntaxOnly` do TypeScript; o uso é o mesmo: UserRole.Admin.
 */
export const UserRole = {
  Provider: 'provider',
  Admin: 'admin',
} as const

export type UserRole = (typeof UserRole)[keyof typeof UserRole]

/** Usuário como fica guardado na base simulada. Nunca é exposto à interface. */
export interface UserAccount {
  id: string
  name: string
  email: string
  role: UserRole
  /** Cadastro de prestador vinculado (apenas para UserRole.Provider). */
  providerId: string | null
  /** Hash da senha (nunca a senha em texto puro). Nulo = conta sem acesso por senha. */
  passwordHash: string | null
  /** Usuários bloqueados não conseguem entrar. */
  active: boolean
  createdAt: string
  lastLoginAt: string | null
}

/** Dados públicos do usuário autenticado (sem informações sensíveis). */
export type AuthUser = Pick<UserAccount, 'id' | 'name' | 'email' | 'role' | 'providerId'>

/** Usuário listado no painel administrativo. */
export type UserSummary = Omit<UserAccount, 'passwordHash'> & { hasPassword: boolean }

export interface NewAdminInput {
  name: string
  email: string
  password: string
}
