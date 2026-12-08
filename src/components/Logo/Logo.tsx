import { Link } from 'react-router-dom'
import { APP_NAME, ROUTES } from '../../config/app'
import styles from './Logo.module.scss'

interface LogoProps {
  tone?: 'dark' | 'light'
}

export function Logo({ tone = 'dark' }: LogoProps) {
  return (
    <Link to={ROUTES.home} className={[styles.logo, styles[tone]].join(' ')} aria-label={`${APP_NAME} — página inicial`}>
      <span className={styles.mark} aria-hidden="true">
        <svg viewBox="0 0 32 32" width="32" height="32">
          <rect width="32" height="32" rx="9" fill="currentColor" />
          <circle cx="14.5" cy="14.5" r="6" fill="none" stroke="#fff" strokeWidth="2.6" />
          <path d="m19 19 5 5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="14.5" cy="14.5" r="2" fill="#fff" />
        </svg>
      </span>
      <span className={styles.wordmark}>
        {APP_NAME.toLowerCase()}
        <span className={styles.dot}>.</span>
      </span>
    </Link>
  )
}
