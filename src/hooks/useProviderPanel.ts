import { useOutletContext } from 'react-router-dom'
import type { Category } from '../interfaces/CategoryInterface'
import type { ProviderAccount, ProviderSelfPatch } from '../interfaces/ProviderAccountInterface'

export interface ProviderPanelContext {
  account: ProviderAccount
  /** Todas as categorias da plataforma. */
  categories: Category[]
  /** Salva alterações do próprio cadastro e mostra o feedback. Resolve `true` em caso de sucesso. */
  saveAccount: (patch: ProviderSelfPatch, successMessage: string) => Promise<boolean>
  /** Substitui os dados carregados (ex.: após alterar o e-mail). */
  replaceAccount: (account: ProviderAccount) => void
}

/** Dados do prestador autenticado, compartilhados pelas páginas do painel. */
export function useProviderPanel(): ProviderPanelContext {
  return useOutletContext<ProviderPanelContext>()
}
