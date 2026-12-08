import { useTheme } from '../../hooks/useTheme'
import { Icon } from '../Icon'
import styles from './ThemeToggle.module.scss'

/** Chave de alternância entre tema claro (sol) e escuro (lua). */
export function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Modo escuro"
      title={isDark ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'}
      className={[styles.toggle, isDark && styles.dark].filter(Boolean).join(' ')}
      onClick={toggleTheme}
    >
      <span className={styles.thumb} aria-hidden="true" />
      <span className={[styles.option, !isDark && styles.active].filter(Boolean).join(' ')} aria-hidden="true">
        <Icon name="sun" size={16} strokeWidth={2} />
      </span>
      <span className={[styles.option, isDark && styles.active].filter(Boolean).join(' ')} aria-hidden="true">
        <Icon name="moon" size={16} strokeWidth={2} />
      </span>
    </button>
  )
}
