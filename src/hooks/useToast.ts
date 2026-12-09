import { useSyncExternalStore } from 'react'

export type ToastTone = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  tone: ToastTone
  message: string
}

/** Notificações rápidas (feedback de ações). Estado global simples, sem Context. */
const DURATION_MS = 4500
let toasts: Toast[] = []
let nextId = 1
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

export function dismissToast(id: number) {
  toasts = toasts.filter((toast) => toast.id !== id)
  emit()
}

export function showToast(message: string, tone: ToastTone = 'success') {
  const toast = { id: nextId++, tone, message }
  toasts = [...toasts.slice(-2), toast]
  emit()
  window.setTimeout(() => dismissToast(toast.id), DURATION_MS)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useToasts(): Toast[] {
  return useSyncExternalStore(subscribe, () => toasts)
}
