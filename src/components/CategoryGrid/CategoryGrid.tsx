import { Link } from 'react-router-dom'
import { ROUTES } from '../../config/app'
import { buildSearchQueryString } from '../../hooks/useSearchFilters'
import type { Category } from '../../interfaces/CategoryInterface'
import { Icon } from '../Icon'
import styles from './CategoryGrid.module.scss'

interface CategoryGridProps {
  categories: Category[]
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  return (
    <ul className={styles.grid}>
      {categories.map((category) => (
        <li key={category.id}>
          <Link
            to={`${ROUTES.search}${buildSearchQueryString({ categorySlug: category.slug })}`}
            className={styles.card}
          >
            <span className={styles.icon}>
              <Icon name={category.icon} size={26} />
            </span>
            <span className={styles.body}>
              <span className={styles.name}>{category.name}</span>
              <span className={styles.description}>{category.description}</span>
            </span>
            <Icon name="arrowRight" size={18} className={styles.arrow} />
          </Link>
        </li>
      ))}
    </ul>
  )
}
