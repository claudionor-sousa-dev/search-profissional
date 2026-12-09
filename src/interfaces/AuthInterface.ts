import type { AuthUser } from './UserInterface'

export interface LoginCredentials {
  email: string
  password: string
  /** Mantém a sessão após fechar o navegador. */
  remember: boolean
}

/** Sessão simulada. Com backend, `token` passará a ser o token emitido pela API. */
export interface Session {
  token: string
  user: AuthUser
  expiresAt: string
}
