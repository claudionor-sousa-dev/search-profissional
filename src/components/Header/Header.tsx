import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ROUTES } from '../../config/app'
import { ROLE_HOME } from '../../config/navigation'
import { useAuth } from '../../hooks/useAuth'
import { ButtonLink } from '../Button'
import { Container } from '../Container'
import { FavoritesLink } from '../FavoritesLink'
import { Icon } from '../Icon'
import { Logo } from '../Logo'
import { ThemeToggle } from '../ThemeToggle'
import styles from './Header.module.scss'

const NAV_ITEMS = [
  { label: 'Início', to: ROUTES.home, end: true },
  { label: 'Buscar profissionais', to: ROUTES.search, end: false },
  { label: 'Categorias', to: ROUTES.categories, end: false },
]

export function Header() {
  const { key: locationKey } = useLocation()
  const { user } = useAuth()
  // O menu fica associado à navegação em que foi aberto: ao navegar, ele fecha sozinho.
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const menuOpen = openedAt === locationKey
  const setMenuOpen = (open: boolean) => setOpenedAt(open ? locationKey : null)

  return (
    <header className={styles.header}>
      <Container className={styles.inner}>
        <Logo />

        {/* No mobile, fica antes do menu no DOM para o foco seguir do botão para os links. */}
        <div className={styles.actions}>
          <FavoritesLink />
          <ThemeToggle />
          <button
            type="button"
            className={styles.menuToggle}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={24} />
            <span className="visually-hidden">{menuOpen ? 'Fechar menu' : 'Abrir menu'}</span>
          </button>
        </div>

        <nav
          id="main-navigation"
          className={[styles.nav, menuOpen && styles.navOpen].filter(Boolean).join(' ')}
          aria-label="Navegação principal"
        >
          <ul className={styles.navList}>
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    [styles.navLink, isActive && !item.to.includes('#') && styles.active].filter(Boolean).join(' ')
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          {user ? (
            <ButtonLink to={ROLE_HOME[user.role]} size="sm" variant="secondary" icon="layoutGrid" className={styles.account}>
              Meu painel
            </ButtonLink>
          ) : (
            <ButtonLink to={ROUTES.login} size="sm" variant="ghost" icon="logIn" className={styles.account}>
              Entrar
            </ButtonLink>
          )}
          <ButtonLink to={ROUTES.register} size="sm" icon="megaphone" className={styles.cta}>
            Divulgue seus serviços
          </ButtonLink>
        </nav>
      </Container>
    </header>
  )
}
