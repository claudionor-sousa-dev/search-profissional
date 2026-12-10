import { useCallback, useEffect, useState } from 'react'
import { Button } from '../../components/Button'
import { Container } from '../../components/Container'
import { Icon } from '../../components/Icon'
import { StatusMessage } from '../../components/StatusMessage'
import { ProfessionalGrid, ProfessionalGridSkeleton } from '../../components/ProfessionalGrid'
import { SearchBar } from '../../components/SearchBar'
import { SearchFiltersPanel } from '../../components/SearchFiltersPanel'
import { getAvailabilityFilterLabel } from '../../config/availabilityOptions'
import {
  RATING_FILTER_OPTIONS,
  RESPONSE_TIME_FILTER_OPTIONS,
  SEARCH_SORT_OPTIONS,
  getOptionLabel,
  isSearchSort,
} from '../../config/searchOptions'
import { useSearchFilters } from '../../hooks/useSearchFilters'
import { useAsync } from '../../hooks/useAsync'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { getCategories, getCities, searchProfessionals } from '../../services/professionalService'
import type { SearchFilters } from '../../interfaces/SearchFiltersInterface'
import { pluralize } from '../../utils/text'
import styles from './Search.module.scss'

const FILTERS_PANEL_ID = 'search-filters'
const SORT_SELECT_ID = 'search-sort'

export function Search() {
  const { filters, updateFilters, clearFilters } = useSearchFilters()
  const categories = useAsync(getCategories)
  const cities = useAsync(getCities)
  const loadResults = useCallback(() => searchProfessionals(filters), [filters])
  const results = useAsync(loadResults)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const categoryList = categories.state.status === 'success' ? categories.state.data : []
  const cityList = cities.state.status === 'success' ? cities.state.data : []
  const selectedCategory = categoryList.find((category) => category.slug === filters.categorySlug)

  const heading = filters.query
    ? `Resultados para “${filters.query}”`
    : selectedCategory
      ? selectedCategory.name
      : 'Todos os profissionais'
  useDocumentTitle(heading)

  const activeFilters: { key: keyof SearchFilters; label: string }[] = []
  if (filters.query) activeFilters.push({ key: 'query', label: `“${filters.query}”` })
  if (filters.categorySlug) activeFilters.push({ key: 'categorySlug', label: selectedCategory?.name ?? filters.categorySlug })
  if (filters.city) activeFilters.push({ key: 'city', label: filters.city })
  if (filters.availability) activeFilters.push({ key: 'availability', label: getAvailabilityFilterLabel(filters.availability) })
  if (filters.emergency) activeFilters.push({ key: 'emergency', label: 'Atendimento emergencial' })
  if (filters.minRating) activeFilters.push({ key: 'minRating', label: getOptionLabel(RATING_FILTER_OPTIONS, filters.minRating) })
  if (filters.maxResponseTime) {
    activeFilters.push({
      key: 'maxResponseTime',
      label: `Responde ${getOptionLabel(RESPONSE_TIME_FILTER_OPTIONS, filters.maxResponseTime).toLowerCase()}`,
    })
  }
  if (filters.withPhotos) activeFilters.push({ key: 'withPhotos', label: 'Com fotos na galeria' })
  if (filters.verified) activeFilters.push({ key: 'verified', label: 'Somente verificados' })
  // RN-06: relevância é o padrão e não vira chip.
  if (filters.sort) activeFilters.push({ key: 'sort', label: `Ordem: ${getOptionLabel(SEARCH_SORT_OPTIONS, filters.sort)}` })

  // A ordenação fica fora do painel, então não entra na contagem do botão "Filtros".
  const panelFilterCount = activeFilters.filter((filter) => filter.key !== 'sort').length

  // Painel de filtros em tela cheia no mobile: fecha com Esc e trava a rolagem do fundo.
  useEffect(() => {
    if (!filtersOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFiltersOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [filtersOpen])

  return (
    <>
      <section className={styles.top}>
        <Container>
          <h1 className={styles.title}>{heading}</h1>
          <p className={styles.subtitle}>
            {filters.city ? `Profissionais que atendem em ${filters.city}` : 'Profissionais e empresas de todas as cidades'}
          </p>
          <div className={styles.search}>
            <SearchBar
              key={`${filters.query}|${filters.city}`}
              variant="compact"
              initialQuery={filters.query}
              initialCity={filters.city}
              serviceSuggestions={categoryList.map((category) => category.name)}
              cities={cityList}
            />
          </div>
        </Container>
      </section>

      <Container className={styles.layout}>
        <SearchFiltersPanel
          id={FILTERS_PANEL_ID}
          categories={categoryList}
          cities={cityList}
          filters={filters}
          onChange={updateFilters}
          onClear={clearFilters}
          mobileOpen={filtersOpen}
          onMobileClose={() => setFiltersOpen(false)}
        />

        <section className={styles.results} aria-labelledby="results-count">
          <div className={styles.resultsHeader}>
            <p id="results-count" className={styles.count} aria-live="polite">
              {results.state.status === 'success'
                ? pluralize(results.state.data.length, 'profissional encontrado', 'profissionais encontrados')
                : results.state.status === 'loading'
                  ? 'Buscando profissionais…'
                  : 'Erro na busca'}
            </p>
            <div className={styles.resultsActions}>
              <div className={styles.sort}>
                <label htmlFor={SORT_SELECT_ID} className={styles.sortLabel}>
                  Ordenar por
                </label>
                <select
                  id={SORT_SELECT_ID}
                  className={styles.sortSelect}
                  value={filters.sort}
                  onChange={(event) => {
                    const { value } = event.target
                    if (isSearchSort(value)) updateFilters({ sort: value })
                  }}
                >
                  {SEARCH_SORT_OPTIONS.map((option) => (
                    <option key={option.value || 'relevancia'} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon="sliders"
                className={styles.filtersToggle}
                aria-expanded={filtersOpen}
                aria-controls={FILTERS_PANEL_ID}
                onClick={() => setFiltersOpen(true)}
              >
                Filtros{panelFilterCount > 0 ? ` (${panelFilterCount})` : ''}
              </Button>
            </div>
          </div>

          {activeFilters.length > 0 && (
            <ul className={styles.chips} aria-label="Filtros ativos">
              {activeFilters.map((filter) => (
                <li key={filter.key}>
                  <button type="button" className={styles.chip} onClick={() => updateFilters({ [filter.key]: '' })}>
                    {filter.label}
                    <Icon name="close" size={14} strokeWidth={2.2} />
                    <span className="visually-hidden">Remover filtro</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {results.state.status === 'loading' && <ProfessionalGridSkeleton count={4} columns={2} />}

          {results.state.status === 'error' && (
            <StatusMessage
              tone="error"
              icon="alert"
              title="Não foi possível carregar os resultados"
              description="Verifique sua conexão e tente novamente."
              action={<Button variant="secondary" onClick={results.retry}>Tentar novamente</Button>}
            />
          )}

          {results.state.status === 'success' &&
            (results.state.data.length > 0 ? (
              <ProfessionalGrid professionals={results.state.data} columns={2} />
            ) : (
              <StatusMessage
                title="Nenhum profissional encontrado"
                description="Tente usar outras palavras, buscar em outra cidade ou remover alguns filtros."
                action={
                  activeFilters.length > 0 && (
                    <Button variant="secondary" icon="close" onClick={clearFilters}>
                      Limpar filtros
                    </Button>
                  )
                }
              />
            ))}
        </section>
      </Container>
    </>
  )
}
