import { useState } from 'react'
import { getDeadlineLabel } from '../../config/quoteRequestOptions'
import type { Professional } from '../../interfaces/ProfessionalInterface'
import type { QuoteRequest } from '../../interfaces/QuoteRequestInterface'
import { formatPhone } from '../../utils/format'
import { buildProfessionalWhatsAppUrl } from '../../utils/whatsapp'
import { Button, ButtonAnchor } from '../Button'
import { Dialog } from '../Dialog'
import { Icon } from '../Icon'
import { QuoteRequestForm } from '../QuoteRequestForm'
import styles from './QuoteRequestDialog.module.scss'

interface QuoteRequestDialogProps {
  open: boolean
  onClose: () => void
  professional: Professional
  /** Avisado quando o cliente abre o WhatsApp pela confirmação. */
  onWhatsAppClick?: () => void
}

interface QuoteRequestSentProps {
  request: QuoteRequest
  professional: Professional
  onClose: () => void
  onWhatsAppClick?: () => void
}

function QuoteRequestSent({ request, professional, onClose, onWhatsAppClick }: QuoteRequestSentProps) {
  return (
    <div className={styles.sent} role="status">
      <span className={styles.icon}>
        <Icon name="check" size={28} strokeWidth={2.2} />
      </span>
      <p className={styles.sentTitle}>Solicitação enviada!</p>
      <p className={styles.sentText}>
        {professional.name} recebeu seu pedido e deve entrar em contato pelo WhatsApp{' '}
        <strong>{formatPhone(request.whatsapp)}</strong>.
      </p>
      <dl className={styles.summary}>
        <div>
          <dt>Serviço</dt>
          <dd>{request.serviceName}</dd>
        </div>
        <div>
          <dt>Local</dt>
          <dd>
            {request.neighborhood}, {request.city}
          </dd>
        </div>
        <div>
          <dt>Prazo</dt>
          <dd>{getDeadlineLabel(request.deadline)}</dd>
        </div>
      </dl>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose}>
          Concluir
        </Button>
        <ButtonAnchor href={buildProfessionalWhatsAppUrl(professional)} variant="whatsapp" icon="whatsapp" onClick={onWhatsAppClick}>
          Conversar no WhatsApp agora
        </ButtonAnchor>
      </div>
    </div>
  )
}

/** Janela com o formulário de orçamento e, após o envio, a confirmação. */
export function QuoteRequestDialog({ open, onClose, professional, onWhatsAppClick }: QuoteRequestDialogProps) {
  const [sent, setSent] = useState<QuoteRequest | null>(null)

  function handleClose() {
    onClose()
    setSent(null)
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={sent ? 'Pedido de orçamento' : `Solicitar orçamento a ${professional.name}`}
      description={sent ? undefined : 'Sem compromisso. Quanto mais detalhes, mais preciso será o orçamento.'}
    >
      {open &&
        (sent ? (
          <QuoteRequestSent
            request={sent}
            professional={professional}
            onClose={handleClose}
            onWhatsAppClick={onWhatsAppClick}
          />
        ) : (
          <QuoteRequestForm professional={professional} onSent={setSent} onCancel={handleClose} />
        ))}
    </Dialog>
  )
}
