import type { ReactNode } from 'react'
import { Icon, type IconName } from '../Icon'
import styles from './StatusMessage.module.scss'

interface StatusMessageProps {
  icon?: IconName
  title: string
  description?: ReactNode
  action?: ReactNode
  tone?: 'neutral' | 'error'
}

/** Mensagem para estados vazios e de erro. */
export function StatusMessage({ icon = 'search', title, description, action, tone = 'neutral' }: StatusMessageProps) {
  return (
    <div className={[styles.status, styles[tone]].join(' ')} role={tone === 'error' ? 'alert' : 'status'}>
      <span className={styles.icon}>
        <Icon name={icon} size={26} />
      </span>
      <h3 className={styles.title}>{title}</h3>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
