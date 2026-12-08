import type { Professional } from '../../interfaces/ProfessionalInterface'
import { getStaggerDelay } from '../../utils/animation'
import { ProfessionalCard } from '../ProfessionalCard'
import { ScrollReveal } from '../ScrollReveal'
import styles from './ProfessionalGrid.module.scss'

interface ProfessionalGridProps {
  professionals: Professional[]
  columns?: 2 | 3
}

export function ProfessionalGrid({ professionals, columns = 3 }: ProfessionalGridProps) {
  return (
    <ul className={[styles.grid, styles[`cols${columns}`]].join(' ')}>
      {professionals.map((professional, index) => (
        <ScrollReveal as="li" key={professional.id} delay={getStaggerDelay(index, columns)}>
          <ProfessionalCard professional={professional} />
        </ScrollReveal>
      ))}
    </ul>
  )
}
