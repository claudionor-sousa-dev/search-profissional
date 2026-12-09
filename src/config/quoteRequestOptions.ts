import type { BadgeTone } from '../components/StatusBadge'
import type { QuoteDeadline, QuoteRequestStatus } from '../interfaces/QuoteRequestInterface'

export const QUOTE_DEADLINE_OPTIONS: { value: QuoteDeadline; label: string }[] = [
  { value: 'urgente', label: 'Urgente (até 24 horas)' },
  { value: 'esta-semana', label: 'Nesta semana' },
  { value: 'este-mes', label: 'Neste mês' },
  { value: 'sem-pressa', label: 'Sem pressa (a combinar)' },
]

export const QUOTE_STATUS: Record<QuoteRequestStatus, { label: string; pluralLabel: string; tone: BadgeTone }> = {
  nova: { label: 'Nova', pluralLabel: 'Novas', tone: 'brand' },
  respondida: { label: 'Respondida', pluralLabel: 'Respondidas', tone: 'success' },
  arquivada: { label: 'Arquivada', pluralLabel: 'Arquivadas', tone: 'neutral' },
}

/** Valor usado quando o serviço desejado não está na lista do profissional. */
export const OTHER_SERVICE_LABEL = 'Outro serviço'

export const QUOTE_LIMITS = {
  description: { min: 20, max: 1000 },
} as const

export function getDeadlineLabel(deadline: QuoteDeadline): string {
  return QUOTE_DEADLINE_OPTIONS.find((option) => option.value === deadline)?.label ?? deadline
}
