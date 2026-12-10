import type { Category } from '../interfaces/CategoryInterface'
import type { Professional } from '../interfaces/ProfessionalInterface'
import type { ProviderAccount } from '../interfaces/ProviderAccountInterface'
import type { Review } from '../interfaces/ReviewInterface'
import { summarizeRatings } from './reviews'

const FALLBACK_CATEGORY: Category = {
  id: 'sem-categoria',
  slug: 'sem-categoria',
  name: 'Serviços gerais',
  description: '',
  icon: 'briefcase',
  active: true,
  suggestedServices: [],
}

/** Nome exibido publicamente: o nome comercial, quando informado. */
export function getProviderDisplayName(account: Pick<ProviderAccount, 'name' | 'businessName'>): string {
  return account.businessName.trim() || account.name
}

/** Converte o cadastro completo no perfil público exibido aos clientes (com o resumo das avaliações). */
export function toProfessional(
  account: ProviderAccount,
  categories: readonly Category[],
  reviews: readonly Pick<Review, 'rating'>[] = [],
): Professional {
  const { average, total } = summarizeRatings(reviews)
  const byId = (id: string) => categories.find((category) => category.id === id)
  const displayName = getProviderDisplayName(account)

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
    rating: { average, total },
    availability: account.availability,
    verified: account.verification.status === 'verificado',
  }
}
