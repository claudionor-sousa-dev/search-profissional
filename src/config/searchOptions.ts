import type { ResponseTime } from '../interfaces/AvailabilityInterface'
import type { RatingFilter, SearchFilters, SearchSort } from '../interfaces/SearchFiltersInterface'
import { RESPONSE_TIME_OPTIONS } from './availabilityOptions'

/** Busca sem nenhum filtro, na ordem de relevância. */
export const EMPTY_SEARCH_FILTERS: SearchFilters = {
  query: '',
  categorySlug: '',
  city: '',
  availability: '',
  emergency: '',
  minRating: '',
  withPhotos: '',
  maxResponseTime: '',
  verified: '',
  sort: '',
}

export const RATING_FILTER_OPTIONS: { value: RatingFilter; label: string }[] = [
  { value: '', label: 'Qualquer avaliação' },
  { value: '3', label: '3 estrelas ou mais' },
  { value: '4', label: '4 estrelas ou mais' },
  { value: '4.5', label: '4,5 estrelas ou mais' },
]

/** "Em até 48 horas" fica de fora: equivale a qualquer prazo. */
export const RESPONSE_TIME_FILTER_OPTIONS: { value: '' | ResponseTime; label: string }[] = [
  { value: '', label: 'Qualquer prazo' },
  ...RESPONSE_TIME_OPTIONS.filter((option) => option.value !== 'ate-48h'),
]

export const SEARCH_SORT_OPTIONS: { value: SearchSort; label: string }[] = [
  { value: '', label: 'Relevância' },
  { value: 'avaliacao', label: 'Melhor avaliados' },
  { value: 'resposta', label: 'Resposta mais rápida' },
]

export function isRatingFilter(value: unknown): value is RatingFilter {
  return RATING_FILTER_OPTIONS.some((option) => option.value === value)
}

export function isResponseTimeFilter(value: unknown): value is '' | ResponseTime {
  return RESPONSE_TIME_FILTER_OPTIONS.some((option) => option.value === value)
}

export function isSearchSort(value: unknown): value is SearchSort {
  return SEARCH_SORT_OPTIONS.some((option) => option.value === value)
}

/** Rótulo de uma opção para os chips da busca (o próprio valor quando desconhecido). */
export function getOptionLabel<T extends string>(options: { value: T; label: string }[], value: T): string {
  return options.find((option) => option.value === value)?.label ?? value
}
