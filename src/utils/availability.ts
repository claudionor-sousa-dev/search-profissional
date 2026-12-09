import { RESPONSE_TIME_OPTIONS, WEEKDAYS } from '../config/availabilityOptions'
import type {
  AvailabilityFilter,
  AvailabilityFormErrors,
  AvailabilityState,
  ProviderAvailability,
  ResponseTime,
  Weekday,
} from '../interfaces/AvailabilityInterface'

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/** Data local no formato AAAA-MM-DD (o mesmo do campo de data do navegador). */
export function toLocalDateKey(timestamp: number): string {
  const date = new Date(timestamp)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** "2026-12-15" → "15/12". */
function formatShortDate(dateKey: string): string {
  const [, month, day] = dateKey.split('-')
  return `${day}/${month}`
}

function nextWorkingDay(workingDays: readonly Weekday[], today: Weekday): Weekday | undefined {
  for (let offset = 1; offset <= 7; offset++) {
    const day = ((today + offset) % 7) as Weekday
    if (workingDays.includes(day)) return day
  }
  return undefined
}

export interface AvailabilityInfo {
  state: AvailabilityState
  label: string
  /** Complemento, ex.: "a partir de segunda-feira". */
  detail?: string
}

/**
 * Situação exibida aos clientes hoje: "Disponível hoje" só vale em dia de atendimento;
 * uma data de retorno que já chegou volta a contar como disponível.
 */
export function getAvailabilityInfo(availability: ProviderAvailability, now = Date.now()): AvailabilityInfo {
  if (availability.status === 'indisponivel') return { state: 'indisponivel', label: 'Indisponível no momento' }

  const todayKey = toLocalDateKey(now)
  const { nextAvailableDate } = availability
  if (availability.status === 'em-breve' && (!nextAvailableDate || nextAvailableDate > todayKey)) {
    return {
      state: 'em-breve',
      label: 'Disponível em breve',
      detail: nextAvailableDate ? `a partir de ${formatShortDate(nextAvailableDate)}` : undefined,
    }
  }

  const today = new Date(now).getDay() as Weekday
  if (availability.workingDays.includes(today)) return { state: 'hoje', label: 'Disponível hoje' }

  const next = nextWorkingDay(availability.workingDays, today)
  return {
    state: 'em-breve',
    label: 'Disponível em breve',
    detail: next === undefined ? undefined : `a partir de ${WEEKDAYS[next].long}`,
  }
}

/** Filtro da busca: "hoje" ou "hoje ou em breve" (exclui os indisponíveis). */
export function matchesAvailabilityFilter(
  availability: ProviderAvailability,
  filter: AvailabilityFilter,
  now = Date.now(),
): boolean {
  if (!filter) return true
  const { state } = getAvailabilityInfo(availability, now)
  return filter === 'hoje' ? state === 'hoje' : state !== 'indisponivel'
}

/** "Segunda a sexta", "Todos os dias" ou a lista abreviada ("Seg, Qua, Sex"). */
export function formatWorkingDays(days: readonly Weekday[]): string {
  const sorted = [...new Set(days)].sort((a, b) => a - b)
  if (sorted.length === 0) return 'Nenhum dia informado'
  if (sorted.length === 7) return 'Todos os dias'

  const consecutive = sorted.every((day, index) => index === 0 || day === sorted[index - 1] + 1)
  if (consecutive && sorted.length >= 3) {
    const first = WEEKDAYS[sorted[0]].long.replace('-feira', '')
    const last = WEEKDAYS[sorted[sorted.length - 1]].long.replace('-feira', '')
    return `${first.charAt(0).toUpperCase()}${first.slice(1)} a ${last}`
  }
  return sorted.map((day) => WEEKDAYS[day].short).join(', ')
}

export function formatWorkingHours(availability: Pick<ProviderAvailability, 'startTime' | 'endTime'>): string {
  return `${availability.startTime} às ${availability.endTime}`
}

export function getResponseTimeLabel(responseTime: ResponseTime): string {
  return RESPONSE_TIME_OPTIONS.find((option) => option.value === responseTime)?.label ?? responseTime
}

/** Erros da configuração (objeto vazio quando está tudo certo). */
export function validateAvailability(availability: ProviderAvailability, now = Date.now()): AvailabilityFormErrors {
  const errors: AvailabilityFormErrors = {}
  if (availability.workingDays.length === 0) errors.workingDays = 'Escolha pelo menos um dia de atendimento.'

  if (!TIME_PATTERN.test(availability.startTime) || !TIME_PATTERN.test(availability.endTime)) {
    errors.hours = 'Informe os horários no formato HH:MM.'
  } else if (availability.startTime >= availability.endTime) {
    errors.hours = 'O horário de início deve ser anterior ao de término.'
  }

  const date = availability.nextAvailableDate
  if (availability.status === 'em-breve' && date) {
    if (!DATE_PATTERN.test(date)) errors.nextAvailableDate = 'Informe uma data válida.'
    else if (date <= toLocalDateKey(now)) errors.nextAvailableDate = 'Escolha uma data a partir de amanhã.'
  }
  return errors
}
