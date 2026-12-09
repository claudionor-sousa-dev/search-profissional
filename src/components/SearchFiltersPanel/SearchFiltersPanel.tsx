import { useId } from 'react'
import { AVAILABILITY_FILTER_OPTIONS } from '../../config/availabilityOptions'
import { Button } from '../Button'
import { Checkbox } from '../Checkbox'
import { Icon } from '../Icon'
import type { Category } from '../../interfaces/CategoryInterface'
import type { SearchFilters } from '../../interfaces/SearchFiltersInterface'
import styles from './SearchFiltersPanel.module.scss'

interface SearchFiltersPanelProps {
  id: string
  categories: Category[]
  cities: string[]
  filters: SearchFilters
  onChange: (changes: Partial<SearchFilters>) => void
  onClear: () => void
  /** Controla a exibição em telas pequenas (no desktop o painel está sempre visível). */
  mobileOpen: boolean
  onMobileClose: () => void
}

export function SearchFiltersPanel({
  id,
  categories,
  cities,
  filters,
  onChange,
  onClear,
  mobileOpen,
  onMobileClose,
}: SearchFiltersPanelProps) {
  const fieldId = useId()
  const hasFilters = Boolean(
    filters.categorySlug || filters.city || filters.query || filters.availability || filters.emergency,
  )
  // Uma cidade digitada livremente na busca também aparece como opção selecionada.
  const cityOptions = filters.city && !cities.includes(filters.city) ? [filters.city, ...cities] : cities

  return (
    <aside id={id} className={[styles.panel, mobileOpen && styles.open].filter(Boolean).join(' ')} aria-label="Filtros">
      <div className={styles.header}>
        <h2 className={styles.title}>
          <Icon name="sliders" size={18} />
          Filtros
        </h2>
        <button type="button" className={styles.close} onClick={onMobileClose}>
          <Icon name="close" size={20} />
          <span className="visually-hidden">Fechar filtros</span>
        </button>
      </div>

      <div className={styles.group}>
        <label htmlFor={`${fieldId}-city`} className={styles.groupTitle}>
          Cidade
        </label>
        <div className={styles.selectWrapper}>
          <Icon name="mapPin" size={18} className={styles.selectIcon} />
          <select
            id={`${fieldId}-city`}
            className={styles.select}
            value={filters.city}
            onChange={(event) => onChange({ city: event.target.value })}
          >
            <option value="">Todas as cidades</option>
            {cityOptions.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className={styles.group}>
        <legend className={styles.groupTitle}>Disponibilidade</legend>
        <div className={styles.options}>
          {AVAILABILITY_FILTER_OPTIONS.map((option) => {
            const checked = filters.availability === option.value
            return (
              <label key={option.value || 'any'} className={[styles.option, checked && styles.optionChecked].filter(Boolean).join(' ')}>
                <input
                  type="radio"
                  name={`${fieldId}-availability`}
                  value={option.value}
                  checked={checked}
                  onChange={() => onChange({ availability: option.value })}
                  className="visually-hidden"
                />
                <span className={styles.radio} aria-hidden="true" />
                {option.label}
              </label>
            )
          })}
        </div>
        <Checkbox
          id={`${fieldId}-emergency`}
          checked={filters.emergency === 'sim'}
          onChange={(checked) => onChange({ emergency: checked ? 'sim' : '' })}
          className={styles.checkbox}
        >
          Atende emergências
        </Checkbox>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.groupTitle}>Categoria</legend>
        <div className={styles.options}>
          {[{ slug: '', name: 'Todas as categorias' }, ...categories].map((category) => {
            const checked = filters.categorySlug === category.slug
            return (
              <label key={category.slug || 'all'} className={[styles.option, checked && styles.optionChecked].filter(Boolean).join(' ')}>
                <input
                  type="radio"
                  name={`${fieldId}-category`}
                  value={category.slug}
                  checked={checked}
                  onChange={() => onChange({ categorySlug: category.slug })}
                  className="visually-hidden"
                />
                <span className={styles.radio} aria-hidden="true" />
                {category.name}
              </label>
            )
          })}
        </div>
      </fieldset>

      {hasFilters && (
        <Button variant="ghost" size="sm" icon="close" onClick={onClear} className={styles.clear}>
          Limpar filtros
        </Button>
      )}

      <div className={styles.mobileFooter}>
        <Button fullWidth onClick={onMobileClose}>
          Ver resultados
        </Button>
      </div>
    </aside>
  )
}
