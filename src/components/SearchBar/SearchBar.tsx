import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../config/app'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { buildSearchQueryString } from '../../hooks/useSearchFilters'
import styles from './SearchBar.module.scss'

interface SearchBarProps {
  variant?: 'hero' | 'compact'
  initialQuery?: string
  initialCity?: string
  /** Sugestões de serviço exibidas no autocompletar. */
  serviceSuggestions?: string[]
  /** Cidades disponíveis exibidas no autocompletar. */
  cities?: string[]
}

export function SearchBar({
  variant = 'hero',
  initialQuery = '',
  initialCity = '',
  serviceSuggestions = [],
  cities = [],
}: SearchBarProps) {
  const navigate = useNavigate()
  const id = useId()
  const [query, setQuery] = useState(initialQuery)
  const [city, setCity] = useState(initialCity)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    navigate(`${ROUTES.search}${buildSearchQueryString({ query, city })}`)
  }

  return (
    <form role="search" className={[styles.form, styles[variant]].join(' ')} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <Icon name="search" size={22} className={styles.fieldIcon} />
        <div className={styles.fieldBody}>
          <label htmlFor={`${id}-query`} className={styles.label}>
            Serviço
          </label>
          <input
            id={`${id}-query`}
            type="search"
            className={styles.input}
            placeholder="Ex.: eletricista, pintor, montador de portão"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            list={serviceSuggestions.length ? `${id}-services` : undefined}
            autoComplete="off"
            enterKeyHint="search"
          />
        </div>
      </div>

      <div className={styles.divider} aria-hidden="true" />

      <div className={[styles.field, styles.cityField].join(' ')}>
        <Icon name="mapPin" size={22} className={styles.fieldIcon} />
        <div className={styles.fieldBody}>
          <label htmlFor={`${id}-city`} className={styles.label}>
            Cidade
          </label>
          <input
            id={`${id}-city`}
            type="text"
            className={styles.input}
            placeholder="Todas as cidades"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            list={cities.length ? `${id}-cities` : undefined}
            autoComplete="off"
          />
        </div>
      </div>

      <Button type="submit" size={variant === 'hero' ? 'lg' : 'md'} icon="search" className={styles.submit}>
        Buscar
      </Button>

      <datalist id={`${id}-services`}>
        {serviceSuggestions.map((suggestion) => (
          <option key={suggestion} value={suggestion} />
        ))}
      </datalist>
      <datalist id={`${id}-cities`}>
        {cities.map((item) => (
          <option key={item} value={item} />
        ))}
      </datalist>
    </form>
  )
}
