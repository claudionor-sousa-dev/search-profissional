export type Theme = 'light' | 'dark'

/**
 * Chave usada no localStorage. Se mudar, atualize também o script inline
 * do index.html, que aplica o tema salvo antes da primeira renderização.
 */
export const THEME_STORAGE_KEY = 'achei-theme'
export const DEFAULT_THEME: Theme = 'light'
export const THEME_CHANGE_EVENT = 'themechange'

const TRANSITION_CLASS = 'theme-transition'
const TRANSITION_MS = 250
let transitionTimer: number | undefined

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark'
}

/** Tema atualmente aplicado ao documento. */
export function getCurrentTheme(): Theme {
  const value = document.documentElement.dataset.theme
  return isTheme(value) ? value : DEFAULT_THEME
}

function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Armazenamento indisponível (ex.: modo privado restrito): o tema vale só para esta sessão.
  }
}

/** Ativa por instantes a transição de cores, para a troca não ser brusca. */
function runThemeTransition() {
  const root = document.documentElement
  root.classList.add(TRANSITION_CLASS)
  window.clearTimeout(transitionTimer)
  transitionTimer = window.setTimeout(() => root.classList.remove(TRANSITION_CLASS), TRANSITION_MS)
}

/** Aplica o tema ao documento sem animação nem persistência (ex.: sincronizar outra aba). */
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT))
}

/** Troca o tema escolhido pelo usuário: aplica com transição e salva a preferência. */
export function setTheme(theme: Theme) {
  runThemeTransition()
  applyTheme(theme)
  saveTheme(theme)
}
