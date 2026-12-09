import { ROUTES } from '../config/app'
import type { ProviderAccount } from '../interfaces/ProviderAccountInterface'

export interface CompletenessItem {
  label: string
  done: boolean
  /** Página do painel onde o item é resolvido. */
  to: string
}

/** Itens que deixam o perfil mais completo e confiável para os clientes. */
export function getProfileCompleteness(account: ProviderAccount) {
  const items: CompletenessItem[] = [
    { label: 'Foto de perfil ou logotipo', done: Boolean(account.photoUrl), to: ROUTES.panel.profile },
    { label: 'Descrição com pelo menos 100 caracteres', done: account.about.trim().length >= 100, to: ROUTES.panel.profile },
    { label: 'Pelo menos 3 serviços cadastrados', done: account.services.length >= 3, to: ROUTES.panel.services },
    { label: 'Pelo menos 3 fotos de trabalhos', done: account.gallery.length >= 3, to: ROUTES.panel.gallery },
    { label: 'Regiões de atendimento informadas', done: account.serviceAreas.length > 0, to: ROUTES.panel.profile },
  ]
  const percent = Math.round((items.filter((item) => item.done).length / items.length) * 100)
  return { items, percent }
}
