import type { ReactNode } from 'react'
import { Icon, type IconName } from '../Icon'
import styles from './NoticeBanner.module.scss'

export type NoticeTone = 'info' | 'brand' | 'danger' | 'success'

interface NoticeBannerProps {
  tone?: NoticeTone
  icon?: IconName
  title?: ReactNode
  children: ReactNode
  /** Botão ou link de ação (ex.: "Assinar agora"). */
  action?: ReactNode
  className?: string
}

/** Aviso em destaque dentro dos painéis. */
export function NoticeBanner({ tone = 'info', icon = 'alert', title, children, action, className }: NoticeBannerProps) {
  return (
    <div
      className={[styles.notice, styles[tone], className].filter(Boolean).join(' ')}
      role={tone === 'danger' ? 'alert' : 'status'}
    >
      <span className={styles.icon}>
        <Icon name={icon} size={20} />
      </span>
      <div className={styles.body}>
        {title && <p className={styles.title}>{title}</p>}
        <p className={styles.message}>{children}</p>
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
