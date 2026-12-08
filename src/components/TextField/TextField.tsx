import type { InputHTMLAttributes, ReactNode } from 'react'
import { getFieldDescribedBy } from '../../utils/formField'
import { FormField } from '../FormField'
import { Icon } from '../Icon'
import styles from './TextField.module.scss'

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  id: string
  label: string
  optional?: boolean
  hint?: ReactNode
  error?: string
  /** Exibe um ícone de confirmação quando o valor é válido. */
  isValid?: boolean
  /** Conteúdo dentro do campo, à direita (ex.: botão de mostrar senha). */
  trailing?: ReactNode
  className?: string
}

export function TextField({ id, label, optional, hint, error, isValid, trailing, className, ...inputProps }: TextFieldProps) {
  const showValid = isValid && !error && !trailing

  return (
    <FormField id={id} label={label} optional={optional} hint={hint} error={error} className={className}>
      <div className={styles.control}>
        <input
          id={id}
          className={[styles.input, (trailing || showValid) && styles.withTrailing].filter(Boolean).join(' ')}
          aria-invalid={error ? true : undefined}
          aria-describedby={getFieldDescribedBy(id, { hint, error })}
          required={!optional}
          {...inputProps}
        />
        {showValid && <Icon name="check" size={18} strokeWidth={2.4} className={styles.validIcon} />}
        {trailing && <div className={styles.trailing}>{trailing}</div>}
      </div>
    </FormField>
  )
}
