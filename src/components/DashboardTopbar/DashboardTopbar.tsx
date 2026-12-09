import { Avatar } from '../Avatar'
import { Icon } from '../Icon'
import { ThemeToggle } from '../ThemeToggle'
import styles from './DashboardTopbar.module.scss'

export interface DashboardUserInfo {
  name: string
  /** Linha secundária (ex.: perfil de acesso ou e-mail). */
  subtitle: string
  photoUrl?: string | null
}

interface DashboardTopbarProps {
  areaLabel: string
  user: DashboardUserInfo
  menuOpen: boolean
  menuControls: string
  onMenuToggle: () => void
}

export function DashboardTopbar({ areaLabel, user, menuOpen, menuControls, onMenuToggle }: DashboardTopbarProps) {
  return (
    <header className={styles.topbar}>
      <button
        type="button"
        className={styles.menuButton}
        aria-expanded={menuOpen}
        aria-controls={menuControls}
        onClick={onMenuToggle}
      >
        <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
        <span className="visually-hidden">{menuOpen ? 'Fechar menu' : 'Abrir menu'}</span>
      </button>

      <p className={styles.area}>{areaLabel}</p>

      <div className={styles.actions}>
        <ThemeToggle />
        <div className={styles.user}>
          <Avatar name={user.name} photoUrl={user.photoUrl ?? undefined} size="sm" />
          <div className={styles.userText}>
            <span className={styles.userName}>{user.name}</span>
            <span className={styles.userSubtitle}>{user.subtitle}</span>
          </div>
        </div>
      </div>
    </header>
  )
}
