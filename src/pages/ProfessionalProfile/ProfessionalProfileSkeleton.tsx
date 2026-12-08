import { Container } from '../../components/Container'
import { Skeleton } from '../../components/Skeleton'
import styles from './ProfessionalProfile.module.scss'

export function ProfessionalProfileSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando perfil">
      <section className={styles.top}>
        <Container>
          <Skeleton width={220} height={14} />
          <div className={styles.identity}>
            <Skeleton width={112} height={112} radius="50%" />
            <div className={styles.identityText}>
              <Skeleton width={180} height={24} radius={999} />
              <Skeleton width="60%" height={36} />
              <Skeleton width="40%" height={18} />
            </div>
          </div>
        </Container>
      </section>
      <Container className={styles.layout}>
        <div className={styles.main}>
          <div className={styles.section}>
            <Skeleton width={120} height={22} />
            <Skeleton height={14} />
            <Skeleton height={14} width="90%" />
            <Skeleton height={14} width="75%" />
          </div>
        </div>
        <div className={styles.aside}>
          <Skeleton height={260} radius={16} />
        </div>
      </Container>
    </div>
  )
}
