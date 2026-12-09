import type { Category } from '../interfaces/CategoryInterface'
import type { Professional } from '../interfaces/ProfessionalInterface'
import type { ProviderAccount } from '../interfaces/ProviderAccountInterface'

const FALLBACK_CATEGORY: Category = {
  id: 'sem-categoria',
  slug: 'sem-categoria',
  name: 'Serviços gerais',
  description: '',
  icon: 'briefcase',
  active: true,
  suggestedServices: [],
}

/** Converte o cadastro completo no perfil público exibido aos clientes. */
export function toProfessional(account: ProviderAccount, categories: readonly Category[]): Professional {
  const byId = (id: string) => categories.find((category) => category.id === id)
  const displayName = account.businessName.trim() || account.name

  return {
    id: account.id,
    slug: account.slug,
    name: displayName,
    type: account.type,
    category: byId(account.categoryId) ?? FALLBACK_CATEGORY,
    additionalCategories: account.additionalCategoryIds
      .map(byId)
      .filter((category): category is Category => category !== undefined && category.active),
    specialty: account.specialty,
    location: account.location,
    serviceAreas: account.serviceAreas,
    summary: account.summary,
    about: account.about,
    services: account.services,
    phone: account.phone,
    whatsapp: account.whatsapp,
    yearsOfExperience: account.yearsOfExperience,
    featured: account.featured,
    photoUrl: account.photoUrl ?? undefined,
    gallery: account.gallery,
  }
}
