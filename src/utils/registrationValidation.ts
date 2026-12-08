import { DESCRIPTION_LIMITS } from '../config/registrationOptions'
import type { ProviderRegistrationData, RegistrationErrors } from '../interfaces/ProviderRegistrationInterface'
import {
  isValidCep,
  isValidCnpj,
  isValidCpf,
  isValidEmail,
  isValidMobile,
  isValidPassword,
  isValidPhone,
} from './validators'

/** Número de WhatsApp efetivo (pode ser o mesmo do telefone). */
export function getEffectiveWhatsapp(data: ProviderRegistrationData): string {
  return data.whatsappSameAsPhone ? data.phone : data.whatsapp
}

function validatePersonal(data: ProviderRegistrationData): RegistrationErrors {
  const errors: RegistrationErrors = {}
  const isCompany = data.providerType === 'empresa'

  if (data.name.trim().length < 3) {
    errors.name = isCompany ? 'Informe o nome da empresa.' : 'Informe seu nome completo.'
  }

  if (!data.document.trim()) {
    errors.document = isCompany ? 'Informe o CNPJ.' : 'Informe o CPF.'
  } else if (isCompany ? !isValidCnpj(data.document) : !isValidCpf(data.document)) {
    errors.document = isCompany ? 'CNPJ inválido. Confira os números.' : 'CPF inválido. Confira os números.'
  }

  if (!data.email.trim()) errors.email = 'Informe seu e-mail.'
  else if (!isValidEmail(data.email)) errors.email = 'Informe um e-mail válido, como nome@exemplo.com.'

  if (!data.phone.trim()) errors.phone = 'Informe um telefone para contato.'
  else if (!isValidPhone(data.phone)) errors.phone = 'Telefone inválido. Inclua o DDD.'

  const whatsapp = getEffectiveWhatsapp(data)
  if (!whatsapp.trim()) {
    errors.whatsapp = 'Informe o número do WhatsApp.'
  } else if (!isValidMobile(whatsapp)) {
    errors.whatsapp = data.whatsappSameAsPhone
      ? 'O telefone informado não é um celular. Informe o WhatsApp separadamente.'
      : 'Informe um celular válido com DDD, como (11) 91234-5678.'
  }

  if (!data.password) errors.password = 'Crie uma senha.'
  else if (!isValidPassword(data.password)) errors.password = 'A senha não atende aos requisitos abaixo.'

  if (!data.confirmPassword) errors.confirmPassword = 'Confirme sua senha.'
  else if (data.confirmPassword !== data.password) errors.confirmPassword = 'As senhas não coincidem.'

  return errors
}

function validateProfessional(data: ProviderRegistrationData): RegistrationErrors {
  const errors: RegistrationErrors = {}
  if (!data.categoryId) errors.categoryId = 'Escolha a categoria principal do seu serviço.'
  if (data.services.length === 0) errors.services = 'Selecione ou adicione pelo menos um serviço.'

  const description = data.description.trim()
  if (!description) errors.description = 'Descreva seu trabalho para os clientes.'
  else if (description.length < DESCRIPTION_LIMITS.min) {
    errors.description = `Escreva pelo menos ${DESCRIPTION_LIMITS.min} caracteres (faltam ${DESCRIPTION_LIMITS.min - description.length}).`
  }
  return errors
}

function validateLocation(data: ProviderRegistrationData): RegistrationErrors {
  const errors: RegistrationErrors = {}
  if (!data.cep.trim()) errors.cep = 'Informe o CEP.'
  else if (!isValidCep(data.cep)) errors.cep = 'CEP inválido. Use o formato 00000-000.'
  if (!data.state) errors.state = 'Selecione o estado.'
  if (data.city.trim().length < 2) errors.city = 'Informe a cidade.'
  if (!data.coverage) errors.coverage = 'Escolha onde você atende.'
  return errors
}

function validateReview(data: ProviderRegistrationData): RegistrationErrors {
  return data.acceptedTerms ? {} : { acceptedTerms: 'Para finalizar, aceite os termos de uso e a política de privacidade.' }
}

/** Erros da etapa informada (índice a partir de 0). A etapa de fotos não tem campos obrigatórios. */
export function validateRegistrationStep(step: number, data: ProviderRegistrationData): RegistrationErrors {
  switch (step) {
    case 0:
      return validatePersonal(data)
    case 1:
      return validateProfessional(data)
    case 2:
      return validateLocation(data)
    case 4:
      return validateReview(data)
    default:
      return {}
  }
}
