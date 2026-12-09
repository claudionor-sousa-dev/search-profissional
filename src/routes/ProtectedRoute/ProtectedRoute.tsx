import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ROUTES } from '../../config/app'
import { useAuth } from '../../hooks/useAuth'
import type { UserRole } from '../../interfaces/UserInterface'
import { wasSessionEndedByUser } from '../../services/session'
import { AccessDenied } from '../../pages/AccessDenied'

interface ProtectedRouteProps {
  /** Perfis que podem acessar as rotas filhas. */
  roles: readonly UserRole[]
  children?: ReactNode
}

/**
 * Protege rotas por perfil: sem sessão, leva ao login (voltando depois para cá);
 * com o perfil errado, mostra "acesso negado".
 * Atenção: no frontend isso só organiza a navegação — a proteção real é do backend.
 */
export function ProtectedRoute({ roles, children }: ProtectedRouteProps) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    // Depois de "Sair", não guarda a página atual para retornar a ela no próximo login.
    const state = wasSessionEndedByUser() ? null : { from: `${location.pathname}${location.search}` }
    return <Navigate to={ROUTES.login} replace state={state} />
  }
  if (!roles.includes(user.role)) return <AccessDenied />

  return children ?? <Outlet />
}
