import { useOutletContext } from 'react-router-dom'
import type { Category } from '../interfaces/CategoryInterface'
import type { ProviderAccount, ProviderSelfPatch } from '../interfaces/ProviderAccountInterface'
import type { MySubscriptionData, SubscriptionAccess } from '../interfaces/SubscriptionInterface'

export interface ProviderPanelContext {
  account: ProviderAccount
  /** Todas as categorias da plataforma. */
  categories: Category[]
  /** Assinatura, plano e pagamentos do prestador. */
  subscription: MySubscriptionData
  /** Situação calculada da assinatura (o que o prestador pode fazer agora). */
  access: SubscriptionAccess
  /** Salva alterações do próprio cadastro e mostra o feedback. Resolve `true` em caso de sucesso. */
  saveAccount: (patch: ProviderSelfPatch, successMessage: string) => Promise<boolean>
  /** Substitui os dados carregados (ex.: após alterar o e-mail). */
  replaceAccount: (account: ProviderAccount) => void
  /** Recarrega cadastro e assinatura em segundo plano (ex.: após um pagamento). */
  refreshPanel: () => void
}

/** Dados do prestador autenticado, compartilhados pelas páginas do painel. */
export function useProviderPanel(): ProviderPanelContext {
  return useOutletContext<ProviderPanelContext>()
}
