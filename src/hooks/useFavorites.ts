import { useSyncExternalStore } from 'react'
import {
  FAVORITES_CHANGE_EVENT,
  FAVORITES_STORAGE_KEY,
  getFavoriteIds,
  removeFavorites,
  toggleFavorite,
} from '../utils/favorites'

function subscribe(onChange: () => void) {
  // Outra aba alterou os favoritos (ou limpou o armazenamento): atualiza aqui também.
  const handleStorage = (event: StorageEvent) => {
    if (event.key === FAVORITES_STORAGE_KEY || event.key === null) onChange()
  }
  window.addEventListener(FAVORITES_CHANGE_EVENT, onChange)
  window.addEventListener('storage', handleStorage)
  return () => {
    window.removeEventListener(FAVORITES_CHANGE_EVENT, onChange)
    window.removeEventListener('storage', handleStorage)
  }
}

/** Favoritos do visitante, sincronizados entre componentes e abas. */
export function useFavorites() {
  const ids = useSyncExternalStore(subscribe, getFavoriteIds)
  return {
    ids,
    count: ids.length,
    isFavorite: (id: string) => ids.includes(id),
    toggle: toggleFavorite,
    remove: removeFavorites,
  }
}
