import { Suspense, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../config/app'
import type { DashboardNavItem } from '../../config/navigation'
import { useAuth } from '../../hooks/useAuth'
import { useScrollManagement } from '../../hooks/useScrollManagement'
import { showToast } from '../../hooks/useToast'
import { DashboardSidebar } from '../DashboardSidebar'
import { LoadingState } from '../LoadingState'
import { DashboardTopbar, type DashboardUserInfo } from '../DashboardTopbar'
import styles from './DashboardLayout.module.scss'

interface DashboardLayoutProps {
  /** Nome da área (ex.: "Painel do prestador"). */
  areaLabel: string
  navItems: DashboardNavItem[]
  user: DashboardUserInfo
  /** Conteúdo extra no rodapé da barra lateral (ex.: status do perfil). */
  sidebarExtra?: ReactNode
  children: ReactNode
}

/** Estrutura comum dos painéis: barra lateral, cabeçalho e conteúdo. */
export function DashboardLayout({ areaLabel, navItems, user, sidebarExtra, children }: DashboardLayoutProps) {
  useScrollManagement()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const { key: locationKey } = useLocation()

  // A gaveta (celular) fica associada à navegação em que foi aberta: ao navegar, fecha sozinha.
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const sidebarOpen = openedAt === locationKey

  function handleLogout() {
    logout()
    navigate(ROUTES.login, { replace: true })
    showToast('Você saiu da sua conta.', 'info')
  }

  return (
    <div className={styles.layout}>
      <a href="#painel-conteudo" className="skip-link">
        Pular para o conteúdo
      </a>

      <DashboardSidebar
        id="painel-navegacao"
        areaLabel={areaLabel}
        navItems={navItems}
        open={sidebarOpen}
        onClose={() => setOpenedAt(null)}
        onLogout={handleLogout}
        extra={sidebarExtra}
      />

      <div className={styles.main}>
        <DashboardTopbar
          areaLabel={areaLabel}
          user={user}
          menuOpen={sidebarOpen}
          menuControls="painel-navegacao"
          onMenuToggle={() => setOpenedAt(sidebarOpen ? null : locationKey)}
        />
        <main id="painel-conteudo" tabIndex={-1} className={styles.content}>
          <Suspense fallback={<LoadingState />}>{children}</Suspense>
        </main>
      </div>
    </div>
  )
}
