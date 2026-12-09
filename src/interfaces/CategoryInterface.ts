import type { IconName } from '../components/Icon'

export interface Category {
  id: string
  slug: string
  name: string
  description: string
  icon: IconName
  /** Categorias inativas não aparecem para clientes nem em novos cadastros. */
  active: boolean
  /** Serviços sugeridos no cadastro e no painel do prestador. */
  suggestedServices: string[]
}

/** Dados editáveis de uma categoria (painel administrativo). */
export type CategoryInput = Pick<Category, 'name' | 'description' | 'icon' | 'suggestedServices'>

/** Categoria com a quantidade de prestadores vinculados (painel administrativo). */
export interface CategoryWithUsage extends Category {
  providerCount: number
}
