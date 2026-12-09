import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { AvailabilityFilter } from '../interfaces/AvailabilityInterface'
import type { SearchFilters } from '../interfaces/SearchFiltersInterface'

const PARAM = {
  query: 'q',
  categorySlug: 'categoria',
  city: 'cidade',
  availability: 'disponibilidade',
  emergency: 'emergencia',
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

/** Mantém os filtros da busca sincronizados com a URL (compartilhável e com histórico). */
export function useSearchFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get(PARAM.query) ?? ''
  const categorySlug = searchParams.get(PARAM.categorySlug) ?? ''
  const city = searchParams.get(PARAM.city) ?? ''
  // Valores desconhecidos na URL são ignorados.
  const availability = parseAvailability(searchParams.get(PARAM.availability))
  const emergency = searchParams.get(PARAM.emergency) === 'sim' ? 'sim' : ''

  const filters = useMemo<SearchFilters>(
    () => ({ query, categorySlug, city, availability, emergency }),
    [query, categorySlug, city, availability, emergency],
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
