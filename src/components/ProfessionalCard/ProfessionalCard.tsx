import { Link } from 'react-router-dom'
import { ROUTES } from '../../config/app'
import type { Professional } from '../../interfaces/ProfessionalInterface'
import { formatExperience, formatLocation, formatProviderType } from '../../utils/format'
import { Avatar } from '../Avatar'
import { Icon } from '../Icon'
import styles from './ProfessionalCard.module.scss'

const MAX_TAGS = 3

interface ProfessionalCardProps {
  professional: Professional
  headingLevel?: 'h2' | 'h3'
}

export function ProfessionalCard({ professional, headingLevel: Heading = 'h3' }: ProfessionalCardProps) {
  const { name, type, specialty, location, summary, services, yearsOfExperience, photoUrl, featured } = professional
  const extraServices = services.length - MAX_TAGS

  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <Avatar name={name} photoUrl={photoUrl} size="lg" shape={type === 'empresa' ? 'square' : 'circle'} />
        <div className={styles.identity}>
          <Heading className={styles.name}>
            <Link to={ROUTES.professional(professional.slug)} className={styles.link}>
              {name}
            </Link>
          </Heading>
          <p className={styles.specialty}>{specialty}</p>
          <p className={styles.type}>
            <Icon name={type === 'empresa' ? 'building' : 'user'} size={14} />
            {formatProviderType(type)}
          </p>
        </div>
        {featured && <span className={styles.badge}>Destaque</span>}
      </div>

      <p className={styles.summary}>{summary}</p>

      <ul className={styles.tags} aria-label="Principais serviços">
        {services.slice(0, MAX_TAGS).map((service) => (
          <li key={service.name} className={styles.tag}>
            {service.name}
          </li>
        ))}
        {extraServices > 0 && <li className={[styles.tag, styles.tagMore].join(' ')}>+{extraServices}</li>}
      </ul>

      <div className={styles.footer}>
        <div className={styles.meta}>
          <span>
            <Icon name="mapPin" size={16} />
            {formatLocation(location)}
          </span>
          <span>
            <Icon name="clock" size={16} />
            {formatExperience(yearsOfExperience)}
          </span>
        </div>
        <span className={styles.cta} aria-hidden="true">
          Ver perfil
          <Icon name="arrowRight" size={16} />
        </span>
      </div>
    </article>
  )
}
