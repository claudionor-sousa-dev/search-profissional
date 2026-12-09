import { Icon } from '../Icon'
import type { ServiceOffering } from '../../interfaces/ServiceInterface'
import styles from './ServiceList.module.scss'

interface ServiceListProps {
  services: ServiceOffering[]
}

export function ServiceList({ services }: ServiceListProps) {
  return (
    <ul className={styles.list}>
      {services.map((service) => (
        <li key={service.name} className={styles.item}>
          <span className={styles.check}>
            <Icon name="check" size={16} strokeWidth={2.4} />
          </span>
          <div>
            <h3 className={styles.name}>{service.name}</h3>
            {service.description && <p className={styles.description}>{service.description}</p>}
          </div>
        </li>
      ))}
    </ul>
  )
}
