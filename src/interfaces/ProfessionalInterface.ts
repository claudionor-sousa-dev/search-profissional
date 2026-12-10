import type { ProviderAvailability } from './AvailabilityInterface'
import type { Category } from './CategoryInterface'
import type { RatingSummary } from './ReviewInterface'
import type { ServiceOffering } from './ServiceInterface'

export type ProviderType = 'autonomo' | 'empresa'

export interface Location {
  city: string
  state: string
}

export interface GalleryItem {
  id: string
  title: string
  /** Opcional enquanto não há upload real de imagens. */
  imageUrl?: string
}

export interface Professional {
  id: string
  slug: string
  name: string
  type: ProviderType
  category: Category
  /** Outras categorias em que o profissional também atua. */
  additionalCategories: Category[]
  specialty: string
  location: Location
  serviceAreas: string[]
  summary: string
  about: string
  services: ServiceOffering[]
  phone: string
  whatsapp: string
  yearsOfExperience: number
  featured: boolean
  photoUrl?: string
  gallery: GalleryItem[]
  /** Média e quantidade de avaliações. */
  rating: RatingSummary
  availability: ProviderAvailability
  /** Dados cadastrais conferidos pela plataforma (sem expor o documento). */
  verified: boolean
}
