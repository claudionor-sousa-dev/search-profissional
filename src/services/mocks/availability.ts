import { DEFAULT_AVAILABILITY } from '../../config/availabilityOptions'
import type { ProviderAvailability } from '../../interfaces/AvailabilityInterface'
import { toLocalDateKey } from '../../utils/availability'
import { addDays } from '../../utils/date'

const WEEKDAYS_ONLY = [1, 2, 3, 4, 5] as const
const MONDAY_TO_SATURDAY = [1, 2, 3, 4, 5, 6] as const
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6] as const

type AvailabilityPlan = Partial<Omit<ProviderAvailability, 'nextAvailableDate'>> & {
  /** Dias até o retorno, para a situação "em breve". */
  returnsInDays?: number
}

/** Disponibilidade fictícia de cada prestador (variada, para demonstrar selos e filtros). */
const PLANS: Record<string, AvailabilityPlan> = {
  'p-01': { workingDays: [...MONDAY_TO_SATURDAY], responseTime: 'ate-3h' },
  'p-02': { workingDays: [...WEEKDAYS_ONLY], startTime: '07:30', endTime: '17:30', responseTime: 'mesmo-dia' },
  'p-03': { workingDays: [...EVERY_DAY], startTime: '00:00', endTime: '23:59', responseTime: 'ate-1h', emergency: true },
  'p-04': { status: 'em-breve', returnsInDays: 4, responseTime: 'ate-24h' },
  'p-05': { workingDays: [...WEEKDAYS_ONLY], startTime: '07:00', endTime: '17:00', responseTime: 'ate-48h' },
  'p-06': { workingDays: [...MONDAY_TO_SATURDAY], responseTime: 'mesmo-dia' },
  'p-07': { status: 'indisponivel' },
  'p-08': { status: 'em-breve', responseTime: 'ate-24h' },
  'p-09': { workingDays: [...MONDAY_TO_SATURDAY], responseTime: 'ate-3h', emergency: true },
  'p-10': { status: 'indisponivel' },
  'p-11': { workingDays: [...EVERY_DAY], startTime: '07:00', endTime: '22:00', responseTime: 'ate-1h', emergency: true },
  'p-12': { workingDays: [2, 4, 6], startTime: '09:00', endTime: '18:00', responseTime: 'ate-24h' },
  'p-13': { status: 'indisponivel' },
  'p-14': { workingDays: [...WEEKDAYS_ONLY], startTime: '06:30', endTime: '15:00', responseTime: 'mesmo-dia' },
  'p-15': { workingDays: [...MONDAY_TO_SATURDAY], startTime: '08:00', endTime: '19:00', responseTime: 'ate-3h', emergency: true },
  'p-16': { status: 'indisponivel', responseTime: 'ate-48h' },
}

export function seedAvailability(providerId: string, now: number): ProviderAvailability {
  const { returnsInDays, ...plan } = PLANS[providerId] ?? {}
  return {
    ...structuredClone(DEFAULT_AVAILABILITY),
    ...plan,
    nextAvailableDate: returnsInDays ? toLocalDateKey(new Date(addDays(now, returnsInDays)).getTime()) : null,
  }
}
