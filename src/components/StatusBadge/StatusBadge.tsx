import type { ReactNode } from 'react'
import { Icon, type IconName } from '../Icon'
import styles from './StatusBadge.module.scss'

export type BadgeTone = 'success' | 'neutral' | 'danger' | 'brand' | 'info'

interface StatusBadgeProps {
  tone?: BadgeTone
  icon?: IconName
  /** Exibe um ponto colorido antes do texto (status). */
  dot?: boolean
  children: ReactNode
}

export function StatusBadge({ tone = 'neutral', icon, dot, children }: StatusBadgeProps) {
  return (
    <span className={[styles.badge, styles[tone]].join(' ')}>
      {dot && <span className={styles.dot} aria-hidden="true" />}
      {icon && <Icon name={icon} size={14} strokeWidth={2.2} />}
      {children}
    </span>
  )
}
