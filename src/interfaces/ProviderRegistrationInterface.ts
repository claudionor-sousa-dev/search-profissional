import type { IconName } from '../components/Icon'
import type { ProviderType } from './ProfessionalInterface'

/** Abrangência geográfica do atendimento. */
export type ServiceCoverage = 'cidade' | 'cidade-regiao' | 'estado' | 'remoto'

/** Imagem escolhida no navegador, com URL local para pré-visualização. */
export interface ImageUpload {
  id: string
  file: File
  previewUrl: string
}

export interface ProviderPersonalInfo {
  providerType: ProviderType
  name: string
  document: string
  email: string
  phone: string
  whatsapp: string
  whatsappSameAsPhone: boolean
  password: string
  confirmPassword: string
}

export interface ProviderProfessionalInfo {
  businessName: string
  categoryId: string
  services: string[]
  description: string
  experience: string
}

export interface ProviderLocationInfo {
  cep: string
  state: string
  city: string
  neighborhood: string
  coverage: ServiceCoverage | ''
  serviceRegion: string
}

export interface ProviderPortfolioInfo {
  profilePhoto: ImageUpload | null
  gallery: ImageUpload[]
}

/** Todos os dados do cadastro, preservados entre as etapas. */
export interface ProviderRegistrationData
  extends ProviderPersonalInfo,
    ProviderProfessionalInfo,
    ProviderLocationInfo,
    ProviderPortfolioInfo {
  acceptedTerms: boolean
}

export type RegistrationField = keyof ProviderRegistrationData

export type RegistrationErrors = Partial<Record<RegistrationField, string>>

/** Propriedades comuns às etapas do formulário. */
export interface RegistrationStepProps {
  data: ProviderRegistrationData
  errors: RegistrationErrors
  onChange: <K extends RegistrationField>(field: K, value: ProviderRegistrationData[K]) => void
  onBlur: (field: RegistrationField) => void
}

export interface RegistrationCategory {
  id: string
  name: string
  icon: IconName
  suggestedServices: string[]
}

export interface SelectOption {
  value: string
  label: string
}
