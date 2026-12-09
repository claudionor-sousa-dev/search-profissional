import type { Session } from '../interfaces/AuthInterface'

/**
 * Guarda a sessão no navegador: localStorage quando "Lembrar de mim" está marcado,
 * sessionStorage (apaga ao fechar o navegador) caso contrário.
 */
const SESSION_KEY = 'achei-session'
const SESSION_EVENT = 'achei-session-change'

let cachedRaw: string | null = null
// Indica se a última sessão foi encerrada pelo próprio usuário (botão "Sair").
let endedByUser = false
let cachedSession: Session | null = null

function readRaw(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

function parse(raw: string | null): Session | null {
  if (!raw) return null
  try {
    const session = JSON.parse(raw) as Session
    return new Date(session.expiresAt).getTime() > Date.now() ? session : null
  } catch {
    return null
  }
}

/** Sessão atual (mesma referência enquanto não mudar, como exige useSyncExternalStore). */
export function getSession(): Session | null {
  const raw = readRaw()
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cachedSession = parse(raw)
  }
  if (cachedSession && new Date(cachedSession.expiresAt).getTime() <= Date.now()) {
    clearSession()
    return null
  }
  return cachedSession
}

function notify() {
  window.dispatchEvent(new Event(SESSION_EVENT))
}

export function saveSession(session: Session, remember: boolean) {
  endedByUser = false
  const raw = JSON.stringify(session)
  try {
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(SESSION_KEY)
    ;(remember ? localStorage : sessionStorage).setItem(SESSION_KEY, raw)
  } catch {
    // Sem armazenamento: a sessão não sobrevive a um recarregamento.
  }
  notify()
}

/** Atualiza os dados do usuário na sessão (ex.: nome ou e-mail alterados). */
export function updateSessionUser(changes: Partial<Session['user']>) {
  const session = getSession()
  if (!session) return
  let remember = false
  try {
    remember = localStorage.getItem(SESSION_KEY) !== null
  } catch {
    // ignora
  }
  saveSession({ ...session, user: { ...session.user, ...changes } }, remember)
}

export function clearSession({ byUser = false }: { byUser?: boolean } = {}) {
  endedByUser = byUser
  try {
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // ignora
  }
  notify()
}

export function subscribeToSession(onChange: () => void) {
  // Login ou logout em outra aba também atualiza esta.
  const handleStorage = (event: StorageEvent) => {
    if (event.key === SESSION_KEY || event.key === null) onChange()
  }
  window.addEventListener(SESSION_EVENT, onChange)
  window.addEventListener('storage', handleStorage)
  return () => {
    window.removeEventListener(SESSION_EVENT, onChange)
    window.removeEventListener('storage', handleStorage)
  }
}

/** Verdadeiro quando o usuário saiu por conta própria (não por expiração ou bloqueio). */
export function wasSessionEndedByUser(): boolean {
  return endedByUser
}
