import type {
  AvailabilityFilter,
  AvailabilityStatus,
  ProviderAvailability,
  ResponseTime,
  Weekday,
} from '../interfaces/AvailabilityInterface'

export const WEEKDAYS: { value: Weekday; short: string; long: string }[] = [
  { value: 0, short: 'Dom', long: 'domingo' },
  { value: 1, short: 'Seg', long: 'segunda-feira' },
  { value: 2, short: 'Ter', long: 'terça-feira' },
  { value: 3, short: 'Qua', long: 'quarta-feira' },
  { value: 4, short: 'Qui', long: 'quinta-feira' },
  { value: 5, short: 'Sex', long: 'sexta-feira' },
  { value: 6, short: 'Sáb', long: 'sábado' },
]

export const AVAILABILITY_STATUS_OPTIONS: { value: AvailabilityStatus; label: string; description: string }[] = [
  { value: 'disponivel', label: 'Disponível', description: 'Aceitando novos serviços nos dias de atendimento.' },
  { value: 'em-breve', label: 'Disponível em breve', description: 'Agenda cheia por alguns dias.' },
  { value: 'indisponivel', label: 'Indisponível', description: 'Não estou aceitando serviços no momento.' },
]

export const RESPONSE_TIME_OPTIONS: { value: ResponseTime; label: string }[] = [
  { value: 'ate-1h', label: 'Em até 1 hora' },
  { value: 'ate-3h', label: 'Em até 3 horas' },
  { value: 'mesmo-dia', label: 'No mesmo dia' },
  { value: 'ate-24h', label: 'Em até 24 horas' },
  { value: 'ate-48h', label: 'Em até 48 horas' },
]

/** Disponibilidade inicial de novos cadastros. */
export const DEFAULT_AVAILABILITY: ProviderAvailability = {
  status: 'disponivel',
  nextAvailableDate: null,
  workingDays: [1, 2, 3, 4, 5],
  startTime: '08:00',
  endTime: '18:00',
  responseTime: 'ate-24h',
  emergency: false,
}

export const AVAILABILITY_FILTER_OPTIONS: { value: AvailabilityFilter; label: string }[] = [
  { value: '', label: 'Qualquer disponibilidade' },
  { value: 'hoje', label: 'Disponível hoje' },
  { value: 'em-breve', label: 'Disponível hoje ou em breve' },
]

export function getAvailabilityFilterLabel(filter: AvailabilityFilter): string {
  return AVAILABILITY_FILTER_OPTIONS.find((option) => option.value === filter)?.label ?? filter
}
