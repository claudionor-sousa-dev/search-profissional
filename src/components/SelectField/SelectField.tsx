import type { ReactNode, SelectHTMLAttributes } from 'react'
import type { SelectOption } from '../../interfaces/ProviderRegistrationInterface'
import { getFieldDescribedBy } from '../../utils/formField'
import { FormField } from '../FormField'
import styles from './SelectField.module.scss'

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  id: string
  label: string
  options: SelectOption[]
  placeholder?: string
  optional?: boolean
  hint?: ReactNode
  error?: string
  className?: string
}

export function SelectField({ id, label, options, placeholder, optional, hint, error, className, ...selectProps }: SelectFieldProps) {
  return (
    <FormField id={id} label={label} optional={optional} hint={hint} error={error} className={className}>
      <select
        id={id}
        className={[styles.select, !selectProps.value && styles.placeholder].filter(Boolean).join(' ')}
        aria-invalid={error ? true : undefined}
        aria-describedby={getFieldDescribedBy(id, { hint, error })}
        required={!optional}
        {...selectProps}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  )
}
