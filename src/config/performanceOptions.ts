import type { PerformancePeriod } from '../interfaces/PerformanceInterface'

export interface PerformancePeriodOption {
  value: PerformancePeriod
  label: string
  /** Texto usado nas comparações, ex.: "em relação aos 7 dias anteriores". */
  comparison: string
}

export const PERFORMANCE_PERIOD_OPTIONS: PerformancePeriodOption[] = [
  { value: 7, label: '7 dias', comparison: 'aos 7 dias anteriores' },
  { value: 30, label: '30 dias', comparison: 'aos 30 dias anteriores' },
  { value: 365, label: '12 meses', comparison: 'aos 12 meses anteriores' },
]

export const DEFAULT_PERFORMANCE_PERIOD: PerformancePeriod = 30

export function isPerformancePeriod(value: unknown): value is PerformancePeriod {
  return PERFORMANCE_PERIOD_OPTIONS.some((option) => option.value === value)
}

export function getPerformancePeriodOption(period: PerformancePeriod): PerformancePeriodOption {
  return PERFORMANCE_PERIOD_OPTIONS.find((option) => option.value === period) ?? PERFORMANCE_PERIOD_OPTIONS[0]
}
