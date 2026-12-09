import styles from './LoadingState.module.scss'

interface LoadingStateProps {
  label?: string
}

/** Indicador de carregamento para áreas inteiras (páginas e painéis). */
export function LoadingState({ label = 'Carregando…' }: LoadingStateProps) {
  return (
    <div className={styles.loading} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
