import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../config/app'
import { Button, ButtonLink } from '../../components/Button'
import { Container } from '../../components/Container'
import { Icon, type IconName } from '../../components/Icon'
import { SectionHeading } from '../../components/SectionHeading'
import { StatusMessage } from '../../components/StatusMessage'
import { CategoryGrid, CategoryGridSkeleton } from '../../components/CategoryGrid'
import { ProfessionalGrid, ProfessionalGridSkeleton } from '../../components/ProfessionalGrid'
import { ScrollReveal } from '../../components/ScrollReveal'
import { SearchBar } from '../../components/SearchBar'
import { buildSearchQueryString } from '../../hooks/useSearchFilters'
import { useAsync } from '../../hooks/useAsync'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { getCategories, getCities, getFeaturedProfessionals } from '../../services/professionalService'
import { getStaggerDelay } from '../../utils/animation'
import styles from './Home.module.scss'

const POPULAR_SEARCHES = ['Eletricista', 'Encanador', 'Montador de portão', 'Pintor', 'Ar-condicionado']

const TRUST_POINTS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'chat', title: 'Contato direto', text: 'Fale com o profissional pelo WhatsApp, sem intermediários.' },
  { icon: 'image', title: 'Trabalhos reais', text: 'Veja fotos de serviços realizados antes de decidir.' },
  { icon: 'mapPin', title: 'Perto de você', text: 'Encontre quem atende na sua cidade e região.' },
]

const HOW_IT_WORKS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'search',
    title: 'Pesquise o serviço',
    text: 'Digite o que você precisa e a sua cidade. Filtre por categoria para refinar.',
  },
  {
    icon: 'user',
    title: 'Compare os perfis',
    text: 'Veja especialidades, serviços oferecidos, região de atendimento e fotos de trabalhos.',
  },
  {
    icon: 'whatsapp',
    title: 'Converse e contrate',
    text: 'Chame no WhatsApp, peça seu orçamento e combine tudo diretamente com o profissional.',
  },
]

const PROVIDER_BENEFITS = [
  'Perfil profissional com fotos dos seus trabalhos',
  'Clientes da sua região chegando pelo WhatsApp',
  'Cadastro gratuito e sem comissão por serviço',
]

export function Home() {
  useDocumentTitle()
  const categories = useAsync(getCategories)
  const cities = useAsync(getCities)
  const featured = useAsync(getFeaturedProfessionals)
  const [showProviderNotice, setShowProviderNotice] = useState(false)

  const categoryNames = categories.state.status === 'success' ? categories.state.data.map((item) => item.name) : []
  const cityOptions = cities.state.status === 'success' ? cities.state.data : []

  return (
    <>
      <section className={styles.hero}>
        <Container className={styles.heroInner}>
          <p className={styles.heroEyebrow}>
            <span className={styles.pulse} aria-hidden="true" />
            Serviços para casa, obra e veículo
          </p>
          <h1 className={styles.heroTitle}>
            Encontre o profissional certo, <span>perto de você.</span>
          </h1>
          <p className={styles.heroLead}>
            Eletricistas, encanadores, pintores e muito mais. Compare perfis, veja fotos de trabalhos e fale direto
            pelo WhatsApp.
          </p>

          <div className={styles.heroSearch}>
            <SearchBar variant="hero" serviceSuggestions={categoryNames} cities={cityOptions} />
          </div>

          <div className={styles.popular}>
            <span className={styles.popularLabel}>Buscas populares:</span>
            <ul className={styles.popularList}>
              {POPULAR_SEARCHES.map((term) => (
                <li key={term}>
                  <Link to={`${ROUTES.search}${buildSearchQueryString({ query: term })}`} className={styles.chip}>
                    {term}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>

        <Container>
          <ul className={styles.trust}>
            {TRUST_POINTS.map((point) => (
              <li key={point.title} className={styles.trustItem}>
                <span className={styles.trustIcon}>
                  <Icon name={point.icon} size={20} />
                </span>
                <div>
                  <p className={styles.trustTitle}>{point.title}</p>
                  <p className={styles.trustText}>{point.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className={styles.section} aria-labelledby="categorias-title" id="categorias">
        <Container>
          <ScrollReveal>
            <SectionHeading
              id="categorias-title"
              eyebrow="Categorias"
              title="Do que você precisa hoje?"
              description="Escolha uma categoria para ver os profissionais disponíveis."
            />
          </ScrollReveal>
          {categories.state.status === 'loading' && <CategoryGridSkeleton />}
          {categories.state.status === 'error' && (
            <StatusMessage
              tone="error"
              icon="alert"
              title="Não foi possível carregar as categorias"
              action={<Button variant="secondary" onClick={categories.retry}>Tentar novamente</Button>}
            />
          )}
          {categories.state.status === 'success' && <CategoryGrid categories={categories.state.data} />}
        </Container>
      </section>

      <section className={[styles.section, styles.sectionAlt].join(' ')} aria-labelledby="destaques-title">
        <Container>
          <ScrollReveal>
            <SectionHeading
              id="destaques-title"
              eyebrow="Em destaque"
              title="Profissionais em destaque"
              description="Perfis completos, com serviços detalhados e fotos de trabalhos realizados."
              action={
                <ButtonLink to={ROUTES.search} variant="secondary" icon="arrowRight" iconPosition="end">
                  Ver todos
                </ButtonLink>
              }
            />
          </ScrollReveal>
          {featured.state.status === 'loading' && <ProfessionalGridSkeleton count={6} />}
          {featured.state.status === 'error' && (
            <StatusMessage
              tone="error"
              icon="alert"
              title="Não foi possível carregar os profissionais"
              action={<Button variant="secondary" onClick={featured.retry}>Tentar novamente</Button>}
            />
          )}
          {featured.state.status === 'success' &&
            (featured.state.data.length > 0 ? (
              <ProfessionalGrid professionals={featured.state.data} />
            ) : (
              <StatusMessage icon="user" title="Nenhum profissional em destaque no momento" />
            ))}
        </Container>
      </section>

      <section className={styles.section} aria-labelledby="como-funciona-title">
        <Container>
          <ScrollReveal>
            <SectionHeading id="como-funciona-title" eyebrow="Como funciona" title="Contratar ficou simples" />
          </ScrollReveal>
          <ol className={styles.steps}>
            {HOW_IT_WORKS.map((step, index) => (
              <ScrollReveal as="li" key={step.title} className={styles.step} delay={getStaggerDelay(index, 3)}>
                <span className={styles.stepNumber} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className={styles.stepIcon}>
                  <Icon name={step.icon} size={24} />
                </span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepText}>{step.text}</p>
              </ScrollReveal>
            ))}
          </ol>
        </Container>
      </section>

      <section className={styles.providerSection} id="para-profissionais" aria-labelledby="para-profissionais-title">
        <Container>
          <ScrollReveal className={styles.provider}>
            <div className={styles.providerContent}>
              <p className={styles.providerEyebrow}>Para profissionais e empresas</p>
              <h2 id="para-profissionais-title" className={styles.providerTitle}>
                Divulgue seus serviços para quem está procurando agora
              </h2>
              <ul className={styles.providerBenefits}>
                {PROVIDER_BENEFITS.map((benefit) => (
                  <li key={benefit}>
                    <Icon name="check" size={18} strokeWidth={2.4} />
                    {benefit}
                  </li>
                ))}
              </ul>
              <div className={styles.providerActions}>
                <Button
                  variant="primary"
                  size="lg"
                  icon="megaphone"
                  onClick={() => setShowProviderNotice(true)}
                  aria-describedby="provider-notice"
                >
                  Quero divulgar meus serviços
                </Button>
                <p id="provider-notice" className={styles.providerNotice} aria-live="polite">
                  {showProviderNotice && 'O cadastro de profissionais será liberado em breve. Obrigado pelo interesse!'}
                </p>
              </div>
            </div>
            <div className={styles.providerVisual} aria-hidden="true">
              <div className={styles.providerMock}>
                <span className={styles.mockAvatar}>
                  <Icon name="briefcase" size={26} />
                </span>
                <span className={styles.mockLine} style={{ width: '70%' }} />
                <span className={styles.mockLine} style={{ width: '45%' }} />
                <div className={styles.mockGallery}>
                  <span />
                  <span />
                  <span />
                </div>
                <span className={styles.mockButton}>
                  <Icon name="whatsapp" size={16} />
                  Novo contato recebido
                </span>
              </div>
            </div>
          </ScrollReveal>
        </Container>
      </section>
    </>
  )
}
