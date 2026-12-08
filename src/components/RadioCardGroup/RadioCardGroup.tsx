import { getFieldDescribedBy, getFieldMessageIds } from '../../utils/formField'
import { Icon, type IconName } from '../Icon'
import styles from './RadioCardGroup.module.scss'

export interface RadioCardOption<T extends string> {
  value: T
  label: string
  description?: string
  icon?: IconName
}

interface RadioCardGroupProps<T extends string> {
  id: string
  name: string
  legend: string
  options: RadioCardOption<T>[]
  value: T | ''
  onChange: (value: T) => void
  error?: string
  /** compact: cartões menores, só com ícone e rótulo (ex.: categorias). */
  variant?: 'default' | 'compact'
  columns?: 2 | 3 | 4 | 5
  className?: string
}

/** Grupo de opções exclusivas apresentado como cartões clicáveis (radio buttons acessíveis). */
export function RadioCardGroup<T extends string>({
  id,
  name,
  legend,
  options,
  value,
  onChange,
  error,
  variant = 'default',
  columns = 2,
  className,
}: RadioCardGroupProps<T>) {
  return (
    <fieldset
      id={id}
      className={[styles.group, className].filter(Boolean).join(' ')}
      aria-describedby={getFieldDescribedBy(id, { error })}
    >
      <legend className={styles.legend}>{legend}</legend>
      <div className={[styles.options, styles[`cols${columns}`], styles[variant]].join(' ')}>
        {options.map((option) => {
          const checked = value === option.value
          return (
            <label
              key={option.value}
              className={[styles.card, checked && styles.checked, error && styles.invalid].filter(Boolean).join(' ')}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="visually-hidden"
              />
              {option.icon && (
                <span className={styles.icon} aria-hidden="true">
                  <Icon name={option.icon} size={variant === 'compact' ? 20 : 22} />
                </span>
              )}
              <span className={styles.text}>
                <span className={styles.label}>{option.label}</span>
                {option.description && <span className={styles.description}>{option.description}</span>}
              </span>
              <span className={styles.radio} aria-hidden="true" />
            </label>
          )
        })}
      </div>
      {error && (
        <p id={getFieldMessageIds(id).error} className={styles.error}>
          <Icon name="alert" size={16} />
          {error}
        </p>
      )}
    </fieldset>
  )
}
