import type { ReactNode } from 'react'
import { Icon, type IconName } from '../Icon'
import styles from './StatCard.module.scss'

interface StatCardProps {
  icon: IconName
  label: string
  value: ReactNode
  hint?: ReactNode
  tone?: 'brand' | 'success' | 'neutral' | 'info'
}

/** Cartão de indicador do dashboard. */
export function StatCard({ icon, label, value, hint, tone = 'brand' }: StatCardProps) {
  return (
    <article className={styles.card}>
      <span className={[styles.icon, styles[tone]].join(' ')}>
        <Icon name={icon} size={22} />
      </span>
      <div className={styles.body}>
        <h3 className={styles.label}>{label}</h3>
        <p className={styles.value}>{value}</p>
        {hint && <p className={styles.hint}>{hint}</p>}
      </div>
    </article>
  )
}
