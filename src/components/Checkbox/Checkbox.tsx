import type { ReactNode } from 'react'
import { getFieldDescribedBy, getFieldMessageIds } from '../../utils/formField'
import { Icon } from '../Icon'
import styles from './Checkbox.module.scss'

interface CheckboxProps {
  id: string
  checked: boolean
  onChange: (checked: boolean) => void
  children: ReactNode
  error?: string
  className?: string
}

export function Checkbox({ id, checked, onChange, children, error, className }: CheckboxProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className={[styles.checkbox, error && styles.invalid].filter(Boolean).join(' ')}>
        <input
          id={id}
          type="checkbox"
          className="visually-hidden"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={getFieldDescribedBy(id, { error })}
        />
        <span className={[styles.box, checked && styles.checked].filter(Boolean).join(' ')} aria-hidden="true">
          {checked && <Icon name="check" size={14} strokeWidth={3} />}
        </span>
        <span className={styles.label}>{children}</span>
      </label>
      {error && (
        <p id={getFieldMessageIds(id).error} className={styles.error}>
          <Icon name="alert" size={16} />
          {error}
        </p>
      )}
    </div>
  )
}
