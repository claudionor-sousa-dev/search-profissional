import type { AvailabilityFilter } from './AvailabilityInterface'

export interface SearchFilters {
  query: string
  categorySlug: string
  city: string
  availability: AvailabilityFilter
  /** 'sim' = somente quem aceita chamados urgentes. */
  emergency: '' | 'sim'
}
