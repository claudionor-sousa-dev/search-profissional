/** Prazo desejado pelo cliente para o serviço. */
export type QuoteDeadline = 'urgente' | 'esta-semana' | 'este-mes' | 'sem-pressa'

/** Situação da solicitação no painel do prestador. */
export type QuoteRequestStatus = 'nova' | 'respondida' | 'arquivada'

/** Campos preenchidos pelo cliente no formulário (telefones com máscara). */
export interface QuoteRequestFormValues {
  clientName: string
  serviceName: string
  description: string
  city: string
  neighborhood: string
  /** Opcional. */
  phone: string
  whatsapp: string
  deadline: QuoteDeadline | ''
}

export type QuoteRequestFormErrors = Partial<Record<keyof QuoteRequestFormValues, string>>

/** Solicitação de orçamento recebida por um prestador. */
export interface QuoteRequest {
  id: string
  providerId: string
  clientName: string
  serviceName: string
  description: string
  city: string
  neighborhood: string
  /** Só dígitos, com DDI 55 (vazio quando não informado). */
  phone: string
  /** Só dígitos, com DDI 55. */
  whatsapp: string
  deadline: QuoteDeadline
  status: QuoteRequestStatus
  createdAt: string
  /** Quando o prestador respondeu pela primeira vez. */
  respondedAt: string | null
}
