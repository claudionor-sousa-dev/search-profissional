import { useCallback, useSyncExternalStore } from 'react'
import {
  applyTheme,
  getCurrentTheme,
  isTheme,
  setTheme,
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  type Theme,
} from '../utils/theme'

function subscribe(onChange: () => void) {
  // Outra aba trocou o tema: aplica aqui também.
  const handleStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY && isTheme(event.newValue)) applyTheme(event.newValue)
  }
  window.addEventListener(THEME_CHANGE_EVENT, onChange)
  window.addEventListener('storage', handleStorage)
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, onChange)
    window.removeEventListener('storage', handleStorage)
  }
}

/** Tema atual (claro/escuro) e funções para alterá-lo. Qualquer componente pode usar. */
export function useTheme() {
  const theme = useSyncExternalStore<Theme>(subscribe, getCurrentTheme)

  const toggleTheme = useCallback(() => setTheme(getCurrentTheme() === 'dark' ? 'light' : 'dark'), [])

  return { theme, isDark: theme === 'dark', setTheme, toggleTheme }
}
