import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ROUTES } from '../../config/app'
import type { DashboardNavItem } from '../../config/navigation'
import { Icon } from '../Icon'
import { Logo } from '../Logo'
import styles from './DashboardSidebar.module.scss'

interface DashboardSidebarProps {
  id: string
  areaLabel: string
  navItems: DashboardNavItem[]
  /** Aberta como gaveta (somente no celular). */
  open: boolean
  onClose: () => void
  onLogout: () => void
  extra?: ReactNode
}

export function DashboardSidebar({ id, areaLabel, navItems, open, onClose, onLogout, extra }: DashboardSidebarProps) {
  return (
    <>
      <div
        className={[styles.overlay, open && styles.overlayVisible].filter(Boolean).join(' ')}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside id={id} className={[styles.sidebar, open && styles.open].filter(Boolean).join(' ')}>
        <div className={styles.brand}>
          <Logo tone="light" />
          <span className={styles.area}>{areaLabel}</span>
        </div>

        <nav className={styles.nav} aria-label={areaLabel}>
          <ul>
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => [styles.link, isActive && styles.active].filter(Boolean).join(' ')}
                >
                  <Icon name={item.icon} size={20} />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.footer}>
          {extra}
          <Link to={ROUTES.home} className={styles.link}>
            <Icon name="globe" size={20} />
            Ir para o site
          </Link>
          <button type="button" className={styles.link} onClick={onLogout}>
            <Icon name="logOut" size={20} />
            Sair da conta
          </button>
        </div>
      </aside>
    </>
  )
}
