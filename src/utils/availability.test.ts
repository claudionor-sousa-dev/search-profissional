import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_AVAILABILITY } from '../config/availabilityOptions'
import type { ProviderAvailability } from '../interfaces/AvailabilityInterface'
import {
  formatWorkingDays,
  getAvailabilityInfo,
  matchesAvailabilityFilter,
  validateAvailability,
} from './availability'

// Quarta-feira, 09/12/2026, às 10h (horário local).
const WEDNESDAY = new Date(2026, 11, 9, 10, 0).getTime()
const SUNDAY = new Date(2026, 11, 13, 10, 0).getTime()

const availability = (changes: Partial<ProviderAvailability> = {}): ProviderAvailability => ({
  ...DEFAULT_AVAILABILITY,
  ...changes,
})

describe('getAvailabilityInfo', () => {
  it('mostra "Disponível hoje" somente em dia de atendimento', () => {
    expect(getAvailabilityInfo(availability(), WEDNESDAY)).toEqual({ state: 'hoje', label: 'Disponível hoje' })
    expect(getAvailabilityInfo(availability(), SUNDAY)).toEqual({
      state: 'em-breve',
      label: 'Disponível em breve',
      detail: 'a partir de segunda-feira',
    })
  })

  it('usa a data de retorno enquanto ela não chega e volta a ficar disponível depois', () => {
    const returning = availability({ status: 'em-breve', nextAvailableDate: '2026-12-15' })
    expect(getAvailabilityInfo(returning, WEDNESDAY)).toEqual({
      state: 'em-breve',
      label: 'Disponível em breve',
      detail: 'a partir de 15/12',
    })
    expect(getAvailabilityInfo(returning, new Date(2026, 11, 15, 9).getTime()).state).toBe('hoje')
    expect(getAvailabilityInfo(availability({ status: 'em-breve' }), WEDNESDAY).detail).toBeUndefined()
  })

  it('indica quando o prestador está indisponível', () => {
    expect(getAvailabilityInfo(availability({ status: 'indisponivel' }), WEDNESDAY)).toEqual({
      state: 'indisponivel',
      label: 'Indisponível no momento',
    })
  })
})

describe('matchesAvailabilityFilter', () => {
  it('filtra por "hoje" ou por "hoje ou em breve" (exclui indisponíveis)', () => {
    const soon = availability({ status: 'em-breve' })
    const unavailable = availability({ status: 'indisponivel' })

    expect(matchesAvailabilityFilter(availability(), 'hoje', WEDNESDAY)).toBe(true)
    expect(matchesAvailabilityFilter(soon, 'hoje', WEDNESDAY)).toBe(false)
    expect(matchesAvailabilityFilter(soon, 'em-breve', WEDNESDAY)).toBe(true)
    expect(matchesAvailabilityFilter(unavailable, 'em-breve', WEDNESDAY)).toBe(false)
    expect(matchesAvailabilityFilter(unavailable, '', WEDNESDAY)).toBe(true)
  })
})

describe('formatWorkingDays', () => {
  it('resume intervalos e lista dias avulsos', () => {
    expect(formatWorkingDays([1, 2, 3, 4, 5])).toBe('Segunda a sexta')
    expect(formatWorkingDays([6, 1, 2, 3, 4, 5])).toBe('Segunda a sábado')
    expect(formatWorkingDays([0, 1, 2, 3, 4, 5, 6])).toBe('Todos os dias')
    expect(formatWorkingDays([2, 4, 6])).toBe('Ter, Qui, Sáb')
    expect(formatWorkingDays([])).toBe('Nenhum dia informado')
  })
})

describe('validateAvailability', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(WEDNESDAY)
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('aceita a configuração padrão', () => {
    expect(validateAvailability(availability())).toEqual({})
  })

  it('exige dias de atendimento, horários coerentes e data de retorno futura', () => {
    expect(
      validateAvailability(
        availability({ workingDays: [], startTime: '18:00', endTime: '08:00', status: 'em-breve', nextAvailableDate: '2026-12-09' }),
      ),
    ).toEqual({
      workingDays: 'Escolha pelo menos um dia de atendimento.',
      hours: 'O horário de início deve ser anterior ao de término.',
      nextAvailableDate: 'Escolha uma data a partir de amanhã.',
    })
    expect(validateAvailability(availability({ startTime: '8h' })).hours).toBe('Informe os horários no formato HH:MM.')
    expect(validateAvailability(availability({ status: 'em-breve', nextAvailableDate: '2026-12-10' }))).toEqual({})
  })
})
