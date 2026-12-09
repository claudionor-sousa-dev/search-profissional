/** Situação informada pelo prestador. */
export type AvailabilityStatus = 'disponivel' | 'em-breve' | 'indisponivel'

/** Situação exibida aos clientes, calculada para o dia de hoje. */
export type AvailabilityState = 'hoje' | 'em-breve' | 'indisponivel'

/** Dia da semana como em `Date.getDay()` (0 = domingo). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** Prazo médio de resposta declarado pelo prestador. */
export type ResponseTime = 'ate-1h' | 'ate-3h' | 'mesmo-dia' | 'ate-24h' | 'ate-48h'

export interface ProviderAvailability {
  status: AvailabilityStatus
  /** Data de retorno (AAAA-MM-DD), opcional quando a situação é "em breve". */
  nextAvailableDate: string | null
  workingDays: Weekday[]
  /** Horários no formato HH:MM. */
  startTime: string
  endTime: string
  responseTime: ResponseTime
  /** Aceita chamados urgentes. */
  emergency: boolean
}

export type AvailabilityFormErrors = Partial<Record<'nextAvailableDate' | 'workingDays' | 'hours', string>>

/** Filtro de disponibilidade da busca ('' = qualquer). */
export type AvailabilityFilter = '' | 'hoje' | 'em-breve'
