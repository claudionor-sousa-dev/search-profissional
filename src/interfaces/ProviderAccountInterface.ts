import type { ProviderAvailability } from './AvailabilityInterface'
import type { GalleryItem, Location, ProviderType } from './ProfessionalInterface'
import type { ServiceCoverage } from './ProviderRegistrationInterface'
import type { ServiceOffering } from './ServiceInterface'
import type { ProviderVerification } from './VerificationInterface'

/** Cadastro completo do prestador (dados públicos e privados). */
export interface ProviderAccount {
  id: string
  slug: string
  /** Usuário dono do cadastro. */
  userId: string | null
  name: string
  businessName: string
  type: ProviderType
  /** CPF ou CNPJ formatado. */
  document: string
  email: string
  /** Telefones guardados só com dígitos e DDI (ex.: 5511912345678). */
  phone: string
  whatsapp: string
  categoryId: string
  additionalCategoryIds: string[]
  specialty: string
  summary: string
  about: string
  services: ServiceOffering[]
  yearsOfExperience: number
  location: Location
  cep: string
  neighborhood: string
  coverage: ServiceCoverage
  serviceAreas: string[]
  photoUrl: string | null
  gallery: GalleryItem[]
  /** Situação, dias e horários de atendimento. */
  availability: ProviderAvailability
  /** Verificação dos dados cadastrais. Só muda pelo verificationService. */
  verification: ProviderVerification
  featured: boolean
  /** Perfis inativos não aparecem para os clientes. */
  active: boolean
  createdAt: string
  updatedAt: string
}

/** Campos que o próprio prestador pode alterar. */
export type ProviderSelfEditableField =
  | 'name'
  | 'businessName'
  | 'type'
  | 'document'
  | 'phone'
  | 'whatsapp'
  | 'categoryId'
  | 'additionalCategoryIds'
  | 'specialty'
  | 'summary'
  | 'about'
  | 'services'
  | 'yearsOfExperience'
  | 'location'
  | 'cep'
  | 'neighborhood'
  | 'coverage'
  | 'serviceAreas'
  | 'photoUrl'
  | 'gallery'
  | 'availability'
  | 'active'

/** Campos que somente o administrador pode alterar, além dos anteriores. */
export type ProviderAdminEditableField = ProviderSelfEditableField | 'email' | 'featured'

export type ProviderSelfPatch = Partial<Pick<ProviderAccount, ProviderSelfEditableField>>
export type ProviderAdminPatch = Partial<Pick<ProviderAccount, ProviderAdminEditableField>>

export type ProviderStatusFilter = 'todos' | 'ativos' | 'inativos'

export interface ProviderListFilters {
  /** Busca por nome, e-mail ou cidade. */
  query: string
  categoryId: string
  status: ProviderStatusFilter
}

/** Valores do formulário de dados cadastrais (texto, como digitado). */
export interface ProviderProfileFormValues {
  type: ProviderType
  name: string
  businessName: string
  document: string
  email: string
  phone: string
  whatsapp: string
  specialty: string
  summary: string
  about: string
  yearsOfExperience: string
  cep: string
  state: string
  city: string
  neighborhood: string
  coverage: ServiceCoverage
  serviceAreas: string[]
}

export type ProviderProfileFormErrors = Partial<Record<keyof ProviderProfileFormValues, string>>
