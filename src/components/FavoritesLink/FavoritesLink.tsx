import { NavLink } from 'react-router-dom'
import { ROUTES } from '../../config/app'
import { useFavorites } from '../../hooks/useFavorites'
import { Icon } from '../Icon'
import styles from './FavoritesLink.module.scss'

/** Atalho do cabeçalho para a lista de favoritos, com a quantidade de perfis salvos. */
export function FavoritesLink() {
  const { count } = useFavorites()
  const label = count === 1 ? 'Favoritos (1 perfil salvo)' : `Favoritos (${count} perfis salvos)`

  return (
    <NavLink
      to={ROUTES.favorites}
      aria-label={label}
      title="Favoritos"
      className={({ isActive }) => [styles.link, isActive ? styles.active : ''].join(' ')}
    >
      <Icon name="heart" size={20} fill={count > 0 ? 'currentColor' : 'none'} />
      {count > 0 && (
        <span className={styles.count} aria-hidden="true">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </NavLink>
  )
}
