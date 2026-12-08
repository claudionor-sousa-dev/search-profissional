import type { ReactNode } from 'react'
import { getFieldMessageIds } from '../../utils/formField'
import { Icon } from '../Icon'
import styles from './FormField.module.scss'

interface FormFieldProps {
  /** Id do controle; também usado para os ids da dica e do erro. */
  id: string
  label: string
  optional?: boolean
  hint?: ReactNode
  error?: string
  /** Conteúdo exibido à direita da dica (ex.: contador de caracteres). */
  aside?: ReactNode
  className?: string
  children: ReactNode
}

/** Estrutura comum de um campo: rótulo, controle, dica e mensagem de erro. */
export function FormField({ id, label, optional, hint, error, aside, className, children }: FormFieldProps) {
  const messageIds = getFieldMessageIds(id)

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {optional && <span className={styles.optional}> (opcional)</span>}
      </label>
      {children}
      {(hint || aside) && !error && (
        <div className={styles.messages}>
          {hint && (
            <p id={messageIds.hint} className={styles.hint}>
              {hint}
            </p>
          )}
          {aside && <span className={styles.aside}>{aside}</span>}
        </div>
      )}
      {error && (
        <p id={messageIds.error} className={styles.error}>
          <Icon name="alert" size={16} />
          {error}
        </p>
      )}
    </div>
  )
}
