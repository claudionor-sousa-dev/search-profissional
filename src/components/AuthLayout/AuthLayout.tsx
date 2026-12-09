import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../config/app'
import { Icon } from '../Icon'
import { Logo } from '../Logo'
import { ThemeToggle } from '../ThemeToggle'
import styles from './AuthLayout.module.scss'

interface AuthLayoutProps {
  children: ReactNode
}

const HIGHLIGHTS = [
  'Atualize seus dados e serviços quando quiser',
  'Mostre fotos dos seus melhores trabalhos',
  'Receba contatos de clientes pelo WhatsApp',
]

/** Estrutura das telas de acesso (login e recuperação de senha). */
export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className={styles.layout}>
      <aside className={styles.brand}>
        <Logo tone="light" />
        <div className={styles.brandText}>
          <h2 className={styles.brandTitle}>Seu trabalho merece ser encontrado.</h2>
          <ul className={styles.highlights}>
            {HIGHLIGHTS.map((item) => (
              <li key={item}>
                <Icon name="check" size={18} strokeWidth={2.4} />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className={styles.brandFooter}>Conectando clientes e profissionais da sua região.</p>
      </aside>

      <div className={styles.panel}>
        <div className={styles.topbar}>
          <Link to={ROUTES.home} className={styles.back}>
            <Icon name="arrowLeft" size={16} />
            Voltar para o site
          </Link>
          <ThemeToggle />
        </div>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  )
}
