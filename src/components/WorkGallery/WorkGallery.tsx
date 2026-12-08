import { Icon, type IconName } from '../Icon'
import type { GalleryItem } from '../../interfaces/ProfessionalInterface'
import { getStaggerDelay } from '../../utils/animation'
import { ScrollReveal } from '../ScrollReveal'
import styles from './WorkGallery.module.scss'

interface WorkGalleryProps {
  items: GalleryItem[]
  /** Ícone usado como ilustração enquanto o item não tem foto. */
  placeholderIcon: IconName
}

const TONES = ['toneA', 'toneB', 'toneC', 'toneD'] as const

export function WorkGallery({ items, placeholderIcon }: WorkGalleryProps) {
  if (items.length === 0) {
    return <p className={styles.empty}>Este profissional ainda não publicou fotos de trabalhos.</p>
  }

  return (
    <ul className={styles.grid}>
      {items.map((item, index) => (
        <ScrollReveal as="li" key={item.id} className={styles.item} delay={getStaggerDelay(index, 3)}>
          <figure className={styles.figure}>
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.title} loading="lazy" className={styles.image} />
            ) : (
              <div className={[styles.placeholder, styles[TONES[index % TONES.length]]].join(' ')} aria-hidden="true">
                <Icon name={placeholderIcon} size={44} strokeWidth={1.4} />
              </div>
            )}
            <figcaption className={styles.caption}>{item.title}</figcaption>
          </figure>
        </ScrollReveal>
      ))}
    </ul>
  )
}
