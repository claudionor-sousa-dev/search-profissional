import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../Icon'
import styles from './PageHeader.module.scss'

interface PageHeaderProps {
  title: ReactNode
  description?: ReactNode
  /** Botões de ação à direita. */
  actions?: ReactNode
  /** Link de retorno exibido acima do título. */
  back?: { to: string; label: string }
}

/** Cabeçalho padrão das páginas dos painéis. */
export function PageHeader({ title, description, actions, back }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.text}>
        {back && (
          <Link to={back.to} className={styles.back}>
            <Icon name="arrowLeft" size={16} />
            {back.label}
          </Link>
        )}
        <h1 className={styles.title}>{title}</h1>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  )
}
