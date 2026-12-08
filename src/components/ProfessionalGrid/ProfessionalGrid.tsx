import type { Professional } from '../../interfaces/ProfessionalInterface'
import { ProfessionalCard } from '../ProfessionalCard'
import styles from './ProfessionalGrid.module.scss'

interface ProfessionalGridProps {
  professionals: Professional[]
  columns?: 2 | 3
}

export function ProfessionalGrid({ professionals, columns = 3 }: ProfessionalGridProps) {
  return (
    <ul className={[styles.grid, styles[`cols${columns}`]].join(' ')}>
      {professionals.map((professional) => (
        <li key={professional.id}>
          <ProfessionalCard professional={professional} />
        </li>
      ))}
    </ul>
  )
}
