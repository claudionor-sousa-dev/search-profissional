import { Button, ButtonAnchor } from '../../../../../components/Button'
import { Icon } from '../../../../../components/Icon'
import { StatusBadge } from '../../../../../components/StatusBadge'
import { APP_NAME } from '../../../../../config/app'
import { getDeadlineLabel, QUOTE_STATUS } from '../../../../../config/quoteRequestOptions'
import type { QuoteRequest, QuoteRequestStatus } from '../../../../../interfaces/QuoteRequestInterface'
import { formatDateTime } from '../../../../../utils/date'
import { formatPhone } from '../../../../../utils/format'
import { getFirstName } from '../../../../../utils/text'
import { buildWhatsAppUrl } from '../../../../../utils/whatsapp'
import styles from './QuoteRequestCard.module.scss'

interface QuoteRequestCardProps {
  request: QuoteRequest
  busy: boolean
  onStatusChange: (status: QuoteRequestStatus) => void
}

/** Uma solicitação de orçamento recebida, com os dados de contato do cliente e as ações. */
export function QuoteRequestCard({ request, busy, onStatusChange }: QuoteRequestCardProps) {
  const status = QUOTE_STATUS[request.status]
  const whatsappUrl = buildWhatsAppUrl(
    request.whatsapp,
    `Olá, ${getFirstName(request.clientName)}! Recebi sua solicitação de orçamento para "${request.serviceName}" pelo ${APP_NAME}.`,
  )

  return (
    <article className={styles.card} aria-label={`Solicitação de ${request.clientName}`}>
      <header className={styles.header}>
        <div className={styles.identity}>
          <p className={styles.client}>{request.clientName}</p>
          <p className={styles.date}>
            Recebida em <time dateTime={request.createdAt}>{formatDateTime(request.createdAt)}</time>
          </p>
        </div>
        <div className={styles.badges}>
          {request.deadline === 'urgente' && (
            <StatusBadge tone="danger" icon="clock">
              Urgente
            </StatusBadge>
          )}
          <StatusBadge tone={status.tone} dot>
            {status.label}
          </StatusBadge>
        </div>
      </header>

      <dl className={styles.details}>
        <div>
          <dt>Serviço</dt>
          <dd>{request.serviceName}</dd>
        </div>
        <div>
          <dt>Prazo</dt>
          <dd>{getDeadlineLabel(request.deadline)}</dd>
        </div>
        <div>
          <dt>Local</dt>
          <dd>
            {request.neighborhood}, {request.city}
          </dd>
        </div>
      </dl>

      <p className={styles.description}>{request.description}</p>

      <ul className={styles.contacts} aria-label="Contato do cliente">
        <li>
          <Icon name="whatsapp" size={16} />
          WhatsApp: {formatPhone(request.whatsapp)}
        </li>
        {request.phone && (
          <li>
            <Icon name="phone" size={16} />
            Telefone: <a href={`tel:+${request.phone}`}>{formatPhone(request.phone)}</a>
          </li>
        )}
      </ul>

      <div className={styles.actions}>
        {request.status === 'arquivada' ? (
          <Button variant="ghost" size="sm" icon="refresh" onClick={() => onStatusChange(request.respondedAt ? 'respondida' : 'nova')} disabled={busy}>
            Reabrir
          </Button>
        ) : (
          <Button variant="ghost" size="sm" icon="trash" onClick={() => onStatusChange('arquivada')} disabled={busy}>
            Arquivar
          </Button>
        )}
        {request.status === 'nova' && (
          <Button variant="secondary" size="sm" icon="check" onClick={() => onStatusChange('respondida')} disabled={busy}>
            Marcar como respondida
          </Button>
        )}
        <ButtonAnchor
          href={whatsappUrl}
          variant="whatsapp"
          size="sm"
          icon="whatsapp"
          onClick={() => {
            if (request.status === 'nova') onStatusChange('respondida')
          }}
        >
          Responder no WhatsApp
        </ButtonAnchor>
      </div>
    </article>
  )
}
