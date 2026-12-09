import type { ReactNode } from 'react'
import styles from './SectionCard.module.scss'

interface SectionCardProps {
  id?: string
  title?: ReactNode
  description?: ReactNode
  /** Ações no canto superior direito (ex.: botão "Editar"). */
  actions?: ReactNode
  children: ReactNode
  className?: string
  /** Elemento usado como container (section por padrão; fieldset em formulários). */
  as?: 'section' | 'div'
}

/** Cartão de conteúdo dos painéis, com título e descrição opcionais. */
export function SectionCard({ id, title, description, actions, children, className, as: Tag = 'section' }: SectionCardProps) {
  return (
    <Tag id={id} className={[styles.card, className].filter(Boolean).join(' ')}>
      {(title || actions) && (
        <header className={styles.header}>
          <div>
            {title && <h2 className={styles.title}>{title}</h2>}
            {description && <p className={styles.description}>{description}</p>}
          </div>
          {actions && <div className={styles.actions}>{actions}</div>}
        </header>
      )}
      {children}
    </Tag>
  )
}
