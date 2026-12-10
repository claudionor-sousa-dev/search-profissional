import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { isRatingFilter, isResponseTimeFilter, isSearchSort } from '../config/searchOptions'
import type { AvailabilityFilter } from '../interfaces/AvailabilityInterface'
import type { SearchFilters } from '../interfaces/SearchFiltersInterface'

const PARAM = {
  query: 'q',
  categorySlug: 'categoria',
  city: 'cidade',
  availability: 'disponibilidade',
  emergency: 'emergencia',
  minRating: 'avaliacao',
  withPhotos: 'fotos',
  maxResponseTime: 'resposta',
  verified: 'verificados',
  sort: 'ordem',
} as const satisfies Record<keyof SearchFilters, string>

export function buildSearchQueryString(filters: Partial<SearchFilters>): string {
  const params = new URLSearchParams()
  for (const key of Object.keys(PARAM) as (keyof SearchFilters)[]) {
    const value = filters[key]?.trim()
    if (value) params.set(PARAM[key], value)
  }
  const query = params.toString()
  return query ? `?${query}` : ''
}

function parseAvailability(value: string | null): AvailabilityFilter {
  return value === 'hoje' || value === 'em-breve' ? value : ''
}

/** Valor permitido pelo guard ou vazio (parâmetros desconhecidos na URL são ignorados). */
function parseWith<T extends string>(value: string | null, guard: (value: unknown) => value is T, empty: T): T {
  return guard(value) ? value : empty
}

const parseFlag = (value: string | null): '' | 'sim' => (value === 'sim' ? 'sim' : '')

/** Mantém os filtros da busca sincronizados com a URL (compartilhável e com histórico). */
export function useSearchFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get(PARAM.query) ?? ''
  const categorySlug = searchParams.get(PARAM.categorySlug) ?? ''
  const city = searchParams.get(PARAM.city) ?? ''
  // Valores desconhecidos na URL são ignorados.
  const availability = parseAvailability(searchParams.get(PARAM.availability))
  const emergency = parseFlag(searchParams.get(PARAM.emergency))
  const minRating = parseWith(searchParams.get(PARAM.minRating), isRatingFilter, '')
  const withPhotos = parseFlag(searchParams.get(PARAM.withPhotos))
  const maxResponseTime = parseWith(searchParams.get(PARAM.maxResponseTime), isResponseTimeFilter, '')
  const verified = parseFlag(searchParams.get(PARAM.verified))
  const sort = parseWith(searchParams.get(PARAM.sort), isSearchSort, '')

  const filters = useMemo<SearchFilters>(
    () => ({ query, categorySlug, city, availability, emergency, minRating, withPhotos, maxResponseTime, verified, sort }),
    [query, categorySlug, city, availability, emergency, minRating, withPhotos, maxResponseTime, verified, sort],
  )

  const updateFilters = useCallback(
    (changes: Partial<SearchFilters>) => {
      setSearchParams(buildSearchQueryString({ ...filters, ...changes }))
    },
    [filters, setSearchParams],
  )

  const clearFilters = useCallback(() => setSearchParams(''), [setSearchParams])

  return { filters, updateFilters, clearFilters }
}
