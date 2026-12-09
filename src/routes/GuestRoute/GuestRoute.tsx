import { Navigate, Outlet } from 'react-router-dom'
import { ROLE_HOME } from '../../config/navigation'
import { useAuth } from '../../hooks/useAuth'

/** Rotas só para visitantes (ex.: login): quem já entrou vai direto para o seu painel. */
export function GuestRoute() {
  const { user } = useAuth()
  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />
  return <Outlet />
}
