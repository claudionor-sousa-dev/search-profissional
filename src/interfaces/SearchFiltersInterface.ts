import type { AvailabilityFilter, ResponseTime } from './AvailabilityInterface'

/** Avaliação mínima (média de estrelas); vazio = qualquer. */
export type RatingFilter = '' | '3' | '4' | '4.5'

/** Ordenação da busca; vazio = relevância (destaques primeiro, depois por nome). */
export type SearchSort = '' | 'avaliacao' | 'resposta'

export interface SearchFilters {
  query: string
  categorySlug: string
  city: string
  availability: AvailabilityFilter
  /** 'sim' = somente quem aceita chamados urgentes. */
  emergency: '' | 'sim'
  minRating: RatingFilter
  /** 'sim' = somente perfis com fotos na galeria. */
  withPhotos: '' | 'sim'
  /** Responde no prazo escolhido ou mais rápido; vazio = qualquer prazo. */
  maxResponseTime: '' | ResponseTime
  /** 'sim' = somente perfis verificados. */
  verified: '' | 'sim'
  sort: SearchSort
}
