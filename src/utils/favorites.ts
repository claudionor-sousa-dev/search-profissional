/**
 * Profissionais favoritos do visitante, guardados só no navegador (o cliente não tem conta).
 * Guarda apenas os ids, do mais recente para o mais antigo; os perfis são sempre lidos
 * atualizados do serviço. Sem localStorage, os favoritos valem só enquanto a página estiver aberta.
 */

export const FAVORITES_STORAGE_KEY = 'achei-favorites'
export const FAVORITES_CHANGE_EVENT = 'favoriteschange'
export const FAVORITES_LIMIT = 100

const EMPTY: readonly string[] = []

let cachedRaw: string | null = null
let cachedIds: readonly string[] = EMPTY
// Usado quando o localStorage não aceita gravação (ex.: navegação privada restrita).
let memoryIds: readonly string[] | null = null

function parse(raw: string | null): readonly string[] {
  if (!raw) return EMPTY
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return EMPTY
    const ids = value.filter((item): item is string => typeof item === 'string' && item.length > 0)
    return [...new Set(ids)].slice(0, FAVORITES_LIMIT)
  } catch {
    return EMPTY
  }
}

/** Ids salvos (mesma referência enquanto não mudarem, como exige o useSyncExternalStore). */
export function getFavoriteIds(): readonly string[] {
  if (memoryIds) return memoryIds
  let raw: string | null
  try {
    raw = localStorage.getItem(FAVORITES_STORAGE_KEY)
  } catch {
    return EMPTY
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cachedIds = parse(raw)
  }
  return cachedIds
}

function save(ids: readonly string[]) {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids))
    memoryIds = null
  } catch {
    memoryIds = ids
  }
  window.dispatchEvent(new Event(FAVORITES_CHANGE_EVENT))
}

export function isFavorite(id: string): boolean {
  return getFavoriteIds().includes(id)
}

/** Salva ou remove o profissional. Devolve se ele ficou salvo. */
export function toggleFavorite(id: string): boolean {
  const ids = getFavoriteIds()
  if (ids.includes(id)) {
    save(ids.filter((item) => item !== id))
    return false
  }
  save([id, ...ids].slice(0, FAVORITES_LIMIT))
  return true
}

/** Remove vários de uma vez (ex.: perfis que não estão mais disponíveis). */
export function removeFavorites(idsToRemove: readonly string[]) {
  const ids = getFavoriteIds()
  const next = ids.filter((id) => !idsToRemove.includes(id))
  if (next.length !== ids.length) save(next)
}
