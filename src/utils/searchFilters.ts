import { RESPONSE_TIME_OPTIONS } from '../config/availabilityOptions'
import type { ResponseTime } from '../interfaces/AvailabilityInterface'
import type { Professional } from '../interfaces/ProfessionalInterface'
import type { RatingFilter, SearchSort } from '../interfaces/SearchFiltersInterface'

/** Posição do prazo na escala crescente de `RESPONSE_TIME_OPTIONS` (1 hora é o mais rápido). */
function responseRank(time: ResponseTime): number {
  const index = RESPONSE_TIME_OPTIONS.findIndex((option) => option.value === time)
  return index === -1 ? RESPONSE_TIME_OPTIONS.length : index
}

/** RN-04: sem avaliações não passa quando há avaliação mínima. */
export function matchesMinRating(professional: Professional, minRating: RatingFilter): boolean {
  if (!minRating) return true
  return professional.rating.total > 0 && professional.rating.average >= Number(minRating)
}

/** RN-05: responde no prazo escolhido ou mais rápido. */
export function matchesResponseTime(professional: Professional, maxResponseTime: '' | ResponseTime): boolean {
  if (!maxResponseTime) return true
  return responseRank(professional.availability.responseTime) <= responseRank(maxResponseTime)
}

/** Relevância: destaques primeiro, depois por nome. */
export function compareByRelevance(a: Professional, b: Professional): number {
  if (a.featured !== b.featured) return a.featured ? -1 : 1
  return a.name.localeCompare(b.name, 'pt-BR')
}

/** RN-02: maior média primeiro, desempate pelo número de avaliações; sem avaliações por último. */
function compareByRating(a: Professional, b: Professional): number {
  const aRated = a.rating.total > 0
  const bRated = b.rating.total > 0
  if (aRated !== bRated) return aRated ? -1 : 1
  return b.rating.average - a.rating.average || b.rating.total - a.rating.total || compareByRelevance(a, b)
}

function compareByResponseTime(a: Professional, b: Professional): number {
  return (
    responseRank(a.availability.responseTime) - responseRank(b.availability.responseTime) || compareByRelevance(a, b)
  )
}

/** Comparador da ordenação escolhida (vazio = relevância). */
export function getSearchComparator(sort: SearchSort): (a: Professional, b: Professional) => number {
  if (sort === 'avaliacao') return compareByRating
  if (sort === 'resposta') return compareByResponseTime
  return compareByRelevance
}
