import '@testing-library/jest-dom/vitest'
import { act, cleanup, configure, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { dismissToast, useToasts } from '../hooks/useToast'
import { resetDatabase } from '../services/mocks/database'
import { clearSession } from '../services/session'
import { installBrowserMocks } from './browserMocks'

/**
 * Configuração global dos testes:
 * - zera a latência fictícia das requisições simuladas (o comportamento continua assíncrono);
 * - cada teste começa com a base de demonstração original e sem sessão;
 * - instala substitutos para APIs do navegador ausentes no jsdom.
 */

vi.mock('../services/mocks/latency', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/mocks/latency')>()
  return {
    simulateRequest: <T>(produce: () => T) => actual.simulateRequest(produce, 0),
  }
})

installBrowserMocks()

// Páginas carregadas sob demanda (lazy) podem levar mais de 1 s na primeira importação.
configure({ asyncUtilTimeout: 4000 })

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  clearSession()
  resetDatabase()
})

afterEach(() => {
  cleanup()
  dismissRemainingToasts()
})

/** As notificações ficam num estado global: as que sobraram não podem aparecer no teste seguinte. */
function dismissRemainingToasts() {
  const { result, unmount } = renderHook(() => useToasts())
  act(() => result.current.forEach((toast) => dismissToast(toast.id)))
  unmount()
}
