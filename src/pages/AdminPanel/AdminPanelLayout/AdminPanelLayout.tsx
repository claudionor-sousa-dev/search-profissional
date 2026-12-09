import { Outlet } from 'react-router-dom'
import { DashboardLayout } from '../../../components/DashboardLayout'
import { ADMIN_NAV_ITEMS } from '../../../config/navigation'
import { ROLE_LABELS } from '../../../config/permissions'
import { useAuth } from '../../../hooks/useAuth'
import { UserRole } from '../../../interfaces/UserInterface'

/** Estrutura do painel administrativo (separado do painel do prestador). */
export function AdminPanelLayout() {
  const { user } = useAuth()

  return (
    <DashboardLayout
      areaLabel="Painel administrativo"
      navItems={ADMIN_NAV_ITEMS}
      user={{ name: user?.name ?? '', subtitle: ROLE_LABELS[user?.role ?? UserRole.Admin] }}
    >
      <Outlet />
    </DashboardLayout>
  )
}
