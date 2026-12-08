import { useState, type KeyboardEvent } from 'react'
import { getFieldDescribedBy, getFieldMessageIds } from '../../utils/formField'
import { normalizeText } from '../../utils/text'
import { Icon } from '../Icon'
import styles from './TagSelector.module.scss'

interface TagSelectorProps {
  id: string
  legend: string
  /** Opções sugeridas, alternadas com um clique. */
  suggestions: string[]
  selected: string[]
  onChange: (selected: string[]) => void
  max?: number
  hint?: string
  error?: string
  /** Permite adicionar itens digitados livremente. */
  allowCustom?: boolean
  customPlaceholder?: string
  /** Rótulo (para leitores de tela) do campo de item personalizado. */
  customLabel?: string
  className?: string
}

/** Seleção múltipla em formato de etiquetas, com sugestões e itens personalizados. */
export function TagSelector({
  id,
  legend,
  suggestions,
  selected,
  onChange,
  max,
  hint,
  error,
  allowCustom = true,
  customPlaceholder = 'Digite e pressione Enter',
  customLabel = 'Adicionar outra opção',
  className,
}: TagSelectorProps) {
  const [draft, setDraft] = useState('')
  const [notice, setNotice] = useState('')
  const isFull = max !== undefined && selected.length >= max
  const isSelected = (item: string) => selected.some((value) => normalizeText(value) === normalizeText(item))
  const customItems = selected.filter((item) => !suggestions.some((s) => normalizeText(s) === normalizeText(item)))
  const messageIds = getFieldMessageIds(id)

  function toggle(item: string) {
    if (isSelected(item)) {
      onChange(selected.filter((value) => normalizeText(value) !== normalizeText(item)))
    } else if (!isFull) {
      onChange([...selected, item])
    }
  }

  function addDraft() {
    const value = draft.trim().replace(/\s+/g, ' ')
    if (!value) return
    if (isSelected(value)) {
      setNotice(`“${value}” já está na lista.`)
    } else if (isFull) {
      setNotice(`Você pode selecionar até ${max} opções.`)
    } else {
      onChange([...selected, value])
      setNotice('')
    }
    setDraft('')
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      addDraft()
    }
  }

  return (
    <fieldset id={id} className={[styles.group, className].filter(Boolean).join(' ')} aria-describedby={getFieldDescribedBy(id, { hint, error })}>
      <legend className={styles.legend}>
        {legend}
        {max !== undefined && (
          <span className={styles.count}>
            {selected.length}/{max}
          </span>
        )}
      </legend>

      {suggestions.length > 0 && (
        <ul className={styles.tags}>
          {suggestions.map((item) => {
            const active = isSelected(item)
            return (
              <li key={item}>
                <button
                  type="button"
                  className={[styles.tag, active && styles.active].filter(Boolean).join(' ')}
                  aria-pressed={active}
                  disabled={!active && isFull}
                  onClick={() => toggle(item)}
                >
                  <Icon name={active ? 'check' : 'plus'} size={14} strokeWidth={2.4} />
                  {item}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {customItems.length > 0 && (
        <ul className={styles.tags} aria-label="Adicionados por você">
          {customItems.map((item) => (
            <li key={item}>
              <span className={[styles.tag, styles.active, styles.custom].join(' ')}>
                {item}
                <button type="button" className={styles.remove} onClick={() => toggle(item)}>
                  <Icon name="close" size={14} strokeWidth={2.4} />
                  <span className="visually-hidden">Remover {item}</span>
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {allowCustom && (
        <div className={styles.addRow}>
          <label htmlFor={`${id}-custom`} className="visually-hidden">
            {customLabel}
          </label>
          <input
            id={`${id}-custom`}
            className={styles.input}
            value={draft}
            placeholder={customPlaceholder}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isFull}
            maxLength={40}
            aria-invalid={error ? true : undefined}
          />
          <button type="button" className={styles.addButton} onClick={addDraft} disabled={isFull || !draft.trim()}>
            <Icon name="plus" size={16} strokeWidth={2.4} />
            Adicionar
          </button>
        </div>
      )}

      <p className={styles.notice} aria-live="polite">
        {notice}
      </p>
      {hint && !error && (
        <p id={messageIds.hint} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={messageIds.error} className={styles.error}>
          <Icon name="alert" size={16} />
          {error}
        </p>
      )}
    </fieldset>
  )
}
