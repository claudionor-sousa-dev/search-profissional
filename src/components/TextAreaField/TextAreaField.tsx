import type { ReactNode, TextareaHTMLAttributes } from 'react'
import { getFieldDescribedBy } from '../../utils/formField'
import { FormField } from '../FormField'
import styles from './TextAreaField.module.scss'

interface TextAreaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  id: string
  label: string
  value: string
  optional?: boolean
  hint?: ReactNode
  error?: string
  /** Exibe o contador de caracteres (requer maxLength). */
  showCounter?: boolean
  className?: string
}

export function TextAreaField({
  id,
  label,
  value,
  optional,
  hint,
  error,
  showCounter,
  maxLength,
  className,
  ...textareaProps
}: TextAreaFieldProps) {
  const counter = showCounter && maxLength ? `${value.length}/${maxLength}` : undefined

  return (
    <FormField id={id} label={label} optional={optional} hint={hint} error={error} aside={counter} className={className}>
      <textarea
        id={id}
        className={styles.textarea}
        value={value}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={getFieldDescribedBy(id, { hint, error })}
        required={!optional}
        {...textareaProps}
      />
    </FormField>
  )
}
