import { Link } from 'react-router-dom'
import { APP_NAME, ROUTES } from '../../config/app'
import { buildSearchQueryString } from '../../hooks/useSearchFilters'
import { Container } from '../Container'
import { Logo } from '../Logo'
import styles from './Footer.module.scss'

const POPULAR_CATEGORIES = [
  { slug: 'eletricista', label: 'Eletricista' },
  { slug: 'encanador', label: 'Encanador' },
  { slug: 'pedreiro', label: 'Pedreiro' },
  { slug: 'pintor', label: 'Pintor' },
  { slug: 'montador-de-portao', label: 'Montador de portão' },
]

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {

  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Logo tone="light" />
            <p>
              Conectamos quem precisa de um serviço a profissionais e empresas da sua região. Contato direto, sem
              intermediários.
            </p>
          </div>

          <nav aria-label="Categorias populares">
            <h2 className={styles.heading}>Categorias</h2>
            <ul className={styles.links}>
              {POPULAR_CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link to={`${ROUTES.search}${buildSearchQueryString({ categorySlug: category.slug })}`}>
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Plataforma">
            <h2 className={styles.heading}>Plataforma</h2>
            <ul className={styles.links}>
              <li>
                <Link to={ROUTES.search}>Buscar profissionais</Link>
              </li>
              <li>
                <Link to={ROUTES.categories}>Todas as categorias</Link>
              </li>
              <li>
                <Link to={ROUTES.forProfessionals}>Para profissionais</Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className={styles.bottom}>
          <p>
            © {CURRENT_YEAR} {APP_NAME}. Todos os direitos reservados.
          </p>
          <p>Os dados exibidos nesta versão são fictícios.</p>
        </div>
      </Container>
    </footer>
  )
}
