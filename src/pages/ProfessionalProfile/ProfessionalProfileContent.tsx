import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../config/app'
import { AvailabilityBadge } from '../../components/AvailabilityBadge'
import { AvailabilityDetails } from '../../components/AvailabilityDetails'
import { Avatar } from '../../components/Avatar'
import { Button, ButtonAnchor } from '../../components/Button'
import { ContactCard } from '../../components/ContactCard'
import { FavoriteButton } from '../../components/FavoriteButton'
import { Container } from '../../components/Container'
import { Icon } from '../../components/Icon'
import { QuoteRequestDialog } from '../../components/QuoteRequestDialog'
import { ReviewsSection } from '../../components/ReviewsSection'
import { ScrollReveal } from '../../components/ScrollReveal'
import { ServiceList } from '../../components/ServiceList'
import { StarRating } from '../../components/StarRating'
import { StatusBadge } from '../../components/StatusBadge'
import { VerifiedBadge } from '../../components/VerifiedBadge'
import { WorkGallery } from '../../components/WorkGallery'
import { buildSearchQueryString } from '../../hooks/useSearchFilters'
import type { ContactEventType } from '../../interfaces/PerformanceInterface'
import type { Professional } from '../../interfaces/ProfessionalInterface'
import { formatExperience, formatLocation, formatProviderType } from '../../utils/format'
import { formatRating } from '../../utils/reviews'
import { pluralize } from '../../utils/text'
import { buildProfessionalWhatsAppUrl } from '../../utils/whatsapp'
import styles from './ProfessionalProfile.module.scss'

interface ProfessionalProfileContentProps {
  professional: Professional
  /** Desligado na pré-visualização do prestador (ele não pede orçamento a si mesmo). */
  allowQuoteRequest?: boolean
  /** Desligado na pré-visualização do prestador (ele não salva o próprio perfil). */
  allowFavorite?: boolean
  /** Registra cliques de contato nas estatísticas (só no perfil público, não na pré-visualização). */
  onContactClick?: (type: ContactEventType) => void
}

export function ProfessionalProfileContent({ professional, allowQuoteRequest = true, allowFavorite = true, onContactClick }: ProfessionalProfileContentProps) {
  const [quoteOpen, setQuoteOpen] = useState(false)
  const openQuote = allowQuoteRequest ? () => setQuoteOpen(true) : undefined
  const { name, type, category, specialty, location, yearsOfExperience, photoUrl, rating, availability } = professional
  const categoryUrl = `${ROUTES.search}${buildSearchQueryString({ categorySlug: category.slug })}`

  return (
    <div className={styles.page}>
      <section className={styles.top}>
        <Container>
          <nav aria-label="Você está em" className={styles.breadcrumb}>
            <ol>
              <li>
                <Link to={ROUTES.home}>Início</Link>
              </li>
              <li>
                <Icon name="chevronRight" size={14} />
                <Link to={categoryUrl}>{category.name}</Link>
              </li>
              <li aria-current="page">
                <Icon name="chevronRight" size={14} />
                <span>{name}</span>
              </li>
            </ol>
          </nav>

          <div className={styles.identity}>
            <Avatar name={name} photoUrl={photoUrl} size="xl" shape={type === 'empresa' ? 'square' : 'circle'} />
            <div className={styles.identityText}>
              <div className={styles.badges}>
                <span className={styles.badge}>
                  <Icon name={type === 'empresa' ? 'building' : 'user'} size={14} />
                  {formatProviderType(type)}
                </span>
                <Link to={categoryUrl} className={[styles.badge, styles.badgeBrand].join(' ')}>
                  <Icon name={category.icon} size={14} />
                  {category.name}
                </Link>
                {professional.verified && <VerifiedBadge />}
                <AvailabilityBadge availability={availability} />
                {availability.emergency && (
                  <StatusBadge tone="brand" icon="bolt">
                    Atende emergências
                  </StatusBadge>
                )}
              </div>
              <h1 className={styles.name}>{name}</h1>
              <p className={styles.specialty}>{specialty}</p>
              <ul className={styles.meta}>
                <li>
                  {rating.total > 0 ? (
                    <a href="#avaliacoes" className={styles.ratingLink}>
                      <StarRating value={rating.average} />
                      <strong>{formatRating(rating.average)}</strong>
                      <span>({pluralize(rating.total, 'avaliação', 'avaliações')})</span>
                    </a>
                  ) : (
                    <>
                      <Icon name="star" size={18} />
                      Sem avaliações ainda
                    </>
                  )}
                </li>
                <li>
                  <Icon name="mapPin" size={18} />
                  {formatLocation(location)}
                </li>
                <li>
                  <Icon name="clock" size={18} />
                  {formatExperience(yearsOfExperience)}
                </li>
                <li>
                  <Icon name="briefcase" size={18} />
                  {professional.services.length} serviços oferecidos
                </li>
              </ul>
            </div>
            {allowFavorite && (
              <FavoriteButton
                professionalId={professional.id}
                professionalName={name}
                showLabel
                className={styles.favorite}
              />
            )}
          </div>
        </Container>
      </section>

      <Container className={styles.layout}>
        <div className={styles.main}>
          <ScrollReveal as="section" className={styles.section} aria-labelledby="sobre-title">
            <h2 id="sobre-title" className={styles.sectionTitle}>
              Sobre
            </h2>
            <p className={styles.about}>{professional.about}</p>
          </ScrollReveal>

          <ScrollReveal as="section" className={styles.section} aria-labelledby="servicos-title">
            <h2 id="servicos-title" className={styles.sectionTitle}>
              Serviços oferecidos
            </h2>
            <ServiceList services={professional.services} />
          </ScrollReveal>

          <ScrollReveal as="section" className={styles.section} aria-labelledby="galeria-title">
            <h2 id="galeria-title" className={styles.sectionTitle}>
              Galeria de trabalhos
              <span className={styles.sectionCount}>{professional.gallery.length}</span>
            </h2>
            <WorkGallery items={professional.gallery} placeholderIcon={category.icon} />
          </ScrollReveal>

          <ScrollReveal as="section" id="avaliacoes" className={styles.section} aria-labelledby="avaliacoes-title">
            <h2 id="avaliacoes-title" className={styles.sectionTitle}>
              Avaliações
              <span className={styles.sectionCount}>{rating.total}</span>
            </h2>
            <ReviewsSection providerId={professional.id} providerName={name} />
          </ScrollReveal>

          <ScrollReveal as="section" className={styles.section} aria-labelledby="disponibilidade-title">
            <h2 id="disponibilidade-title" className={styles.sectionTitle}>
              Disponibilidade e horários
            </h2>
            <AvailabilityDetails availability={availability} />
          </ScrollReveal>

          <ScrollReveal as="section" className={styles.section} aria-labelledby="atendimento-title">
            <h2 id="atendimento-title" className={styles.sectionTitle}>
              Localização e área de atendimento
            </h2>
            <p className={styles.location}>
              <Icon name="mapPin" size={20} />
              Baseado em <strong>{formatLocation(location)}</strong>
            </p>
            <ul className={styles.areas} aria-label="Regiões atendidas">
              {professional.serviceAreas.map((area) => (
                <li key={area} className={styles.area}>
                  {area}
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </div>

        <aside className={styles.aside}>
          <ContactCard professional={professional} onRequestQuote={openQuote} onContactClick={onContactClick} />
        </aside>
      </Container>

      <div className={styles.mobileContact}>
        <Button variant="secondary" size="lg" icon="receipt" onClick={openQuote} disabled={!openQuote} aria-label="Solicitar orçamento">
          Orçamento
        </Button>
        <ButtonAnchor
          href={buildProfessionalWhatsAppUrl(professional)}
          variant="whatsapp"
          size="lg"
          icon="whatsapp"
          fullWidth
          aria-label="Conversar no WhatsApp"
          onClick={() => onContactClick?.('whatsapp-click')}
        >
          WhatsApp
        </ButtonAnchor>
      </div>

      {allowQuoteRequest && (
        <QuoteRequestDialog
          open={quoteOpen}
          onClose={() => setQuoteOpen(false)}
          professional={professional}
          onWhatsAppClick={() => onContactClick?.('whatsapp-click')}
        />
      )}
    </div>
  )
}
