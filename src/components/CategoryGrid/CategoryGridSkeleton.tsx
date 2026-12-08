import { Skeleton } from '../Skeleton'
import styles from './CategoryGrid.module.scss'

export function CategoryGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className={styles.grid} aria-busy="true" aria-label="Carregando categorias">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className={styles.card}>
          <Skeleton width={52} height={52} radius={14} />
          <span className={styles.body}>
            <Skeleton width="70%" height={16} />
            <Skeleton width="90%" height={12} />
          </span>
        </li>
      ))}
    </ul>
  )
}
