import { ProfessionalCardSkeleton } from '../ProfessionalCard'
import styles from './ProfessionalGrid.module.scss'

export function ProfessionalGridSkeleton({ count = 6, columns = 3 }: { count?: number; columns?: 2 | 3 }) {
  return (
    <ul className={[styles.grid, styles[`cols${columns}`]].join(' ')} aria-busy="true" aria-label="Carregando profissionais">
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <ProfessionalCardSkeleton />
        </li>
      ))}
    </ul>
  )
}
