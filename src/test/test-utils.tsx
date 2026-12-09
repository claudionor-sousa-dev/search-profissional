import { render, screen } from '@testing-library/react'
import userEvent, { type Options as UserEventOptions } from '@testing-library/user-event'
import type { ReactElement, ReactNode } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { vi } from 'vitest'
import App from '../App'
import { DEMO_ACCOUNTS } from '../config/demoAccounts'
import { login } from '../services/authService'
import { resetDatabase } from '../services/mocks/database'
import { createMediaQueryList } from './browserMocks'

/** Sem pausa entre as teclas digitadas: os testes ficam bem mais rápidos. */
function setupUser(options?: UserEventOptions) {
  return userEvent.setup({ delay: null, ...options })
}

/** Renderiza a aplicação completa (rotas, assistente e notificações) a partir de uma rota. */
export function renderApp(route = '/', userOptions?: UserEventOptions) {
  window.history.pushState({}, '', route)
  const user = setupUser(userOptions)
  return { user, ...render(<App />) }
}

interface RouterOptions {
  route?: string
  /** Padrão da rota, quando o componente lê parâmetros da URL (ex.: "/perfil/:slug"). */
  path?: string
  userOptions?: UserEventOptions
}

/** Renderiza um componente isolado dentro de um roteador em memória (mantido também no `rerender`). */
export function renderWithRouter(ui: ReactElement, { route = '/', path, userOptions }: RouterOptions = {}) {
  const user = setupUser(userOptions)
  function RouterWrapper({ children }: { children: ReactNode }) {
    return (
      <MemoryRouter initialEntries={[route]}>
        {path ? (
          <Routes>
            <Route path={path} element={children} />
          </Routes>
        ) : (
          children
        )}
      </MemoryRouter>
    )
  }
  return { user, ...render(ui, { wrapper: RouterWrapper }) }
}

export type DemoAccount = keyof typeof DEMO_ACCOUNTS

/** Entra com uma das contas fictícias de demonstração (autenticação simulada). */
export function signIn(account: DemoAccount) {
  const { email, password } = DEMO_ACCOUNTS[account]
  return login({ email, password, remember: false })
}

/** Seção (ou cartão) identificada pelo seu título, para restringir as buscas com `within`. */
export function getSection(title: string): HTMLElement {
  const section = screen.getByRole('heading', { name: title }).closest<HTMLElement>('section')
  if (!section) throw new Error(`Seção "${title}" não encontrada.`)
  return section
}

/** Linha da tabela que contém o texto informado (ex.: nome ou e-mail), para usar com `within`. */
export function getRow(text: string): HTMLElement {
  // Ignora o texto repetido dentro de botões (ex.: "Editar Jardineiro").
  const [match] = screen.getAllByText(text).filter((element) => !element.closest('button'))
  const row = match?.closest<HTMLElement>('tr')
  if (!row) throw new Error(`Linha com "${text}" não encontrada.`)
  return row
}

/** Caminho atual do navegador (usado com renderApp). */
export function currentPath(): string {
  return `${window.location.pathname}${window.location.search}`
}

/** Simula o resultado das media queries (ex.: tela de celular). Desfeito ao fim do teste. */
export function mockMediaQuery(matches: (query: string) => boolean) {
  return vi.spyOn(window, 'matchMedia').mockImplementation((query) => createMediaQueryList(query, matches(query)))
}

/** Arquivo de imagem fictício para testes de upload. */
export function createImageFile(name = 'foto.jpg', { type = 'image/jpeg', sizeKb = 10 } = {}): File {
  return new File([new Uint8Array(sizeKb * 1024)], name, { type })
}

/**
 * Fixa a data e a hora (somente o relógio; temporizadores continuam reais) e recria a
 * base de demonstração em relação a ela. Chame `vi.useRealTimers()` no afterEach.
 */
export function setFixedDate(date: Date) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(date)
  resetDatabase()
}
