import type {
  ProviderAccount,
  ProviderAdminPatch,
  ProviderProfileFormErrors,
  ProviderProfileFormValues,
} from '../interfaces/ProviderAccountInterface'
import { formatPhone } from './format'
import { toStoredPhone } from './masks'
import { isValidCep, isValidCnpj, isValidCpf, isValidEmail, isValidMobile, isValidPhone } from './validators'

export const PROFILE_LIMITS = {
  specialty: 80,
  summary: 200,
  about: { min: 30, max: 1000 },
  maxExperience: 70,
  maxServiceAreas: 12,
} as const

export function toProfileFormValues(account: ProviderAccount): ProviderProfileFormValues {
  return {
    type: account.type,
    name: account.name,
    businessName: account.businessName,
    document: account.document,
    email: account.email,
    phone: formatPhone(account.phone),
    whatsapp: formatPhone(account.whatsapp),
    specialty: account.specialty,
    summary: account.summary,
    about: account.about,
    yearsOfExperience: String(account.yearsOfExperience),
    cep: account.cep,
    state: account.location.state,
    city: account.location.city,
    neighborhood: account.neighborhood,
    coverage: account.coverage,
    serviceAreas: account.serviceAreas,
  }
}

/** Converte o formulário nas alterações enviadas ao serviço. */
export function toProfilePatch(values: ProviderProfileFormValues, includeEmail: boolean): ProviderAdminPatch {
  const patch: ProviderAdminPatch = {
    type: values.type,
    name: values.name.trim(),
    businessName: values.businessName.trim(),
    document: values.document,
    phone: toStoredPhone(values.phone),
    whatsapp: toStoredPhone(values.whatsapp),
    specialty: values.specialty.trim(),
    summary: values.summary.trim(),
    about: values.about.trim(),
    yearsOfExperience: Number(values.yearsOfExperience) || 0,
    cep: values.cep,
    location: { city: values.city.trim(), state: values.state },
    neighborhood: values.neighborhood.trim(),
    coverage: values.coverage,
    serviceAreas: values.serviceAreas,
  }
  if (includeEmail) patch.email = values.email
  return patch
}

export function validateProfileForm(values: ProviderProfileFormValues, includeEmail: boolean): ProviderProfileFormErrors {
  const errors: ProviderProfileFormErrors = {}
  const isCompany = values.type === 'empresa'

  if (values.name.trim().length < 3) errors.name = isCompany ? 'Informe o nome da empresa.' : 'Informe o nome completo.'

  if (!values.document.trim()) errors.document = isCompany ? 'Informe o CNPJ.' : 'Informe o CPF.'
  else if (isCompany ? !isValidCnpj(values.document) : !isValidCpf(values.document)) {
    errors.document = isCompany ? 'CNPJ inválido.' : 'CPF inválido.'
  }

  if (includeEmail && !isValidEmail(values.email)) errors.email = 'Informe um e-mail válido.'
  if (!isValidPhone(values.phone)) errors.phone = 'Informe um telefone válido com DDD.'
  if (!isValidMobile(values.whatsapp)) errors.whatsapp = 'Informe um celular válido com DDD.'

  if (!values.specialty.trim()) errors.specialty = 'Informe sua especialidade.'
  if (!values.summary.trim()) errors.summary = 'Escreva um resumo para os resultados de busca.'
  const about = values.about.trim()
  if (about.length < PROFILE_LIMITS.about.min) {
    errors.about = `Escreva pelo menos ${PROFILE_LIMITS.about.min} caracteres.`
  }

  const years = Number(values.yearsOfExperience)
  if (values.yearsOfExperience.trim() === '' || !Number.isInteger(years) || years < 0 || years > PROFILE_LIMITS.maxExperience) {
    errors.yearsOfExperience = 'Informe um número de anos válido.'
  }

  // O CEP é opcional para cadastros antigos, mas, se informado, precisa ser válido.
  if (values.cep.trim() && !isValidCep(values.cep)) errors.cep = 'CEP inválido.'
  if (!values.state) errors.state = 'Selecione o estado.'
  if (values.city.trim().length < 2) errors.city = 'Informe a cidade.'
  if (values.serviceAreas.length === 0) errors.serviceAreas = 'Informe ao menos uma região de atendimento.'

  return errors
}
