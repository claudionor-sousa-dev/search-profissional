import { Skeleton } from '../Skeleton'
import styles from './ProfessionalCard.module.scss'

export function ProfessionalCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={styles.top}>
        <Skeleton width={72} height={72} radius="50%" />
        <div className={styles.identity}>
          <Skeleton width="65%" height={18} />
          <Skeleton width="85%" height={14} />
          <Skeleton width="40%" height={12} />
        </div>
      </div>
      <div className={styles.summary}>
        <Skeleton height={12} />
        <Skeleton height={12} width="92%" />
        <Skeleton height={12} width="60%" />
      </div>
      <div className={styles.tags}>
        <Skeleton width={110} height={26} radius={999} />
        <Skeleton width={90} height={26} radius={999} />
      </div>
      <div className={styles.footer}>
        <Skeleton width="55%" height={14} />
      </div>
    </div>
  )
}
