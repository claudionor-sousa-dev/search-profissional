import { QUOTE_DEADLINE_OPTIONS, QUOTE_LIMITS } from '../config/quoteRequestOptions'
import type { QuoteDeadline, QuoteRequestFormErrors, QuoteRequestFormValues } from '../interfaces/QuoteRequestInterface'
import { toStoredPhone } from './masks'
import { isValidMobile, isValidPhone } from './validators'

export const EMPTY_QUOTE_REQUEST: QuoteRequestFormValues = {
  clientName: '',
  serviceName: '',
  description: '',
  city: '',
  neighborhood: '',
  phone: '',
  whatsapp: '',
  deadline: '',
}

export function isQuoteDeadline(value: string): value is QuoteDeadline {
  return QUOTE_DEADLINE_OPTIONS.some((option) => option.value === value)
}

/** Erros do formulário de orçamento (objeto vazio quando está tudo certo). */
export function validateQuoteRequest(values: QuoteRequestFormValues): QuoteRequestFormErrors {
  const errors: QuoteRequestFormErrors = {}
  const description = values.description.trim()

  if (values.clientName.trim().length < 2) errors.clientName = 'Informe seu nome.'
  if (!values.serviceName.trim()) errors.serviceName = 'Escolha o serviço desejado.'
  if (description.length < QUOTE_LIMITS.description.min) {
    errors.description = `Descreva o que você precisa (pelo menos ${QUOTE_LIMITS.description.min} caracteres).`
  } else if (description.length > QUOTE_LIMITS.description.max) {
    errors.description = `Use no máximo ${QUOTE_LIMITS.description.max} caracteres.`
  }
  if (values.city.trim().length < 2) errors.city = 'Informe a cidade.'
  if (values.neighborhood.trim().length < 2) errors.neighborhood = 'Informe o bairro.'
  if (values.phone.trim() && !isValidPhone(values.phone)) errors.phone = 'Informe um telefone válido com DDD.'
  if (!isValidMobile(values.whatsapp)) errors.whatsapp = 'Informe um celular válido com DDD.'
  if (!isQuoteDeadline(values.deadline)) errors.deadline = 'Escolha o prazo desejado.'

  return errors
}

export function hasQuoteRequestErrors(errors: QuoteRequestFormErrors): boolean {
  return Object.keys(errors).length > 0
}

/** Dados limpos para gravar: textos sem espaços extras e telefones só com dígitos (DDI 55). */
export function normalizeQuoteRequest(values: QuoteRequestFormValues & { deadline: QuoteDeadline }) {
  return {
    clientName: values.clientName.trim().replace(/\s+/g, ' '),
    serviceName: values.serviceName.trim(),
    description: values.description.trim(),
    city: values.city.trim(),
    neighborhood: values.neighborhood.trim(),
    phone: values.phone.trim() ? toStoredPhone(values.phone) : '',
    whatsapp: toStoredPhone(values.whatsapp),
    deadline: values.deadline,
  }
}
