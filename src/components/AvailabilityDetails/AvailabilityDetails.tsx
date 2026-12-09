import type { ProviderAvailability } from '../../interfaces/AvailabilityInterface'
import { formatWorkingDays, formatWorkingHours, getResponseTimeLabel } from '../../utils/availability'
import { AvailabilityBadge } from '../AvailabilityBadge'
import { Icon, type IconName } from '../Icon'
import styles from './AvailabilityDetails.module.scss'

interface AvailabilityDetailsProps {
  availability: ProviderAvailability
}

/** Situação, dias e horários de atendimento, prazo de resposta e atendimento emergencial. */
export function AvailabilityDetails({ availability }: AvailabilityDetailsProps) {
  const items: { icon: IconName; term: string; value: string }[] = [
    { icon: 'calendar', term: 'Dias de atendimento', value: formatWorkingDays(availability.workingDays) },
    { icon: 'clock', term: 'Horário', value: formatWorkingHours(availability) },
    { icon: 'chat', term: 'Responde', value: getResponseTimeLabel(availability.responseTime) },
    {
      icon: 'bolt',
      term: 'Atendimento emergencial',
      value: availability.emergency ? 'Aceita chamados urgentes' : 'Não atende emergências',
    },
  ]

  return (
    <div className={styles.details}>
      <AvailabilityBadge availability={availability} showDetail />
      <dl className={styles.list}>
        {items.map((item) => (
          <div key={item.term} className={styles.item}>
            <dt>
              <Icon name={item.icon} size={18} />
              {item.term}
            </dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
