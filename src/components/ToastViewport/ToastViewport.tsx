import { dismissToast, useToasts } from '../../hooks/useToast'
import { Icon } from '../Icon'
import styles from './ToastViewport.module.scss'

const ICONS = { success: 'check', error: 'alert', info: 'sparkles' } as const

/** Área onde as notificações rápidas aparecem (anunciadas por leitores de tela). */
export function ToastViewport() {
  const toasts = useToasts()

  return (
    <div className={styles.viewport} role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={[styles.toast, styles[toast.tone]].join(' ')}>
          <span className={styles.icon}>
            <Icon name={ICONS[toast.tone]} size={18} strokeWidth={2.2} />
          </span>
          <p className={styles.message}>{toast.message}</p>
          <button type="button" className={styles.close} onClick={() => dismissToast(toast.id)}>
            <Icon name="close" size={16} />
            <span className="visually-hidden">Fechar notificação</span>
          </button>
        </div>
      ))}
    </div>
  )
}
