import { Button, ButtonAnchor } from '../Button'
import { Icon } from '../Icon'
import type { ContactEventType } from '../../interfaces/PerformanceInterface'
import type { Professional } from '../../interfaces/ProfessionalInterface'
import { formatLocation, formatPhone } from '../../utils/format'
import { buildProfessionalWhatsAppUrl } from '../../utils/whatsapp'
import styles from './ContactCard.module.scss'

interface ContactCardProps {
  professional: Professional
  /** Abre o pedido de orçamento. Sem ela, o botão aparece desabilitado (ex.: pré-visualização do prestador). */
  onRequestQuote?: () => void
  /** Avisado a cada clique no WhatsApp ou no telefone (estatísticas do perfil). */
  onContactClick?: (type: ContactEventType) => void
}

export function ContactCard({ professional, onRequestQuote, onContactClick }: ContactCardProps) {
  return (
    <section className={styles.card} aria-labelledby="contact-title">
      <h2 id="contact-title" className={styles.title}>
        Fale com {professional.type === 'empresa' ? 'a empresa' : 'o profissional'}
      </h2>
      <p className={styles.text}>Peça um orçamento sem compromisso. O contato é direto, sem intermediários.</p>

      <ButtonAnchor
        href={buildProfessionalWhatsAppUrl(professional)}
        variant="whatsapp"
        size="lg"
        icon="whatsapp"
        fullWidth
        onClick={() => onContactClick?.('whatsapp-click')}
      >
        Conversar no WhatsApp
      </ButtonAnchor>

      <Button variant="secondary" size="lg" icon="receipt" fullWidth onClick={onRequestQuote} disabled={!onRequestQuote}>
        Solicitar orçamento
      </Button>

      <dl className={styles.details}>
        <div className={styles.detail}>
          <dt>
            <Icon name="phone" size={18} />
            <span className="visually-hidden">Telefone</span>
          </dt>
          <dd>
            <a href={`tel:+${professional.phone}`} className={styles.phone} onClick={() => onContactClick?.('phone-click')}>
              {formatPhone(professional.phone)}
            </a>
          </dd>
        </div>
        <div className={styles.detail}>
          <dt>
            <Icon name="mapPin" size={18} />
            <span className="visually-hidden">Localização</span>
          </dt>
          <dd>{formatLocation(professional.location)}</dd>
        </div>
      </dl>
    </section>
  )
}
