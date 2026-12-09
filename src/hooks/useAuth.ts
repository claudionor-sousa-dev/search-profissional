import { useCallback, useSyncExternalStore } from 'react'
import { hasPermission, type Permission } from '../config/permissions'
import type { LoginCredentials } from '../interfaces/AuthInterface'
import { login as loginRequest, logout as logoutRequest } from '../services/authService'
import { getSession, subscribeToSession } from '../services/session'

/** Usuário autenticado, permissões e ações de login/logout. Qualquer componente pode usar. */
export function useAuth() {
  const session = useSyncExternalStore(subscribeToSession, getSession)
  const user = session?.user ?? null

  const login = useCallback((credentials: LoginCredentials) => loginRequest(credentials), [])
  const logout = useCallback(() => logoutRequest(), [])
  const can = useCallback((permission: Permission) => hasPermission(user, permission), [user])

  return { user, isAuthenticated: user !== null, login, logout, can }
}
