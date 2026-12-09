import styles from './SegmentedControl.module.scss'

export interface SegmentedOption<T extends string | number> {
  value: T
  label: string
}

interface SegmentedControlProps<T extends string | number> {
  /** Nome do grupo, lido por leitores de tela (e exibido quando `showLegend`). */
  legend: string
  name: string
  options: readonly SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  showLegend?: boolean
}

/** Escolha única entre poucas opções curtas (ex.: período), em formato de botões agrupados. */
export function SegmentedControl<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
  showLegend = false,
}: SegmentedControlProps<T>) {
  return (
    <fieldset className={styles.group}>
      <legend className={showLegend ? styles.legend : 'visually-hidden'}>{legend}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
