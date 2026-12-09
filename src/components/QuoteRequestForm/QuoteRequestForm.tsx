import { useState, type FormEvent } from 'react'
import { OTHER_SERVICE_LABEL, QUOTE_DEADLINE_OPTIONS, QUOTE_LIMITS } from '../../config/quoteRequestOptions'
import type { Professional } from '../../interfaces/ProfessionalInterface'
import type { QuoteRequest, QuoteRequestFormValues } from '../../interfaces/QuoteRequestInterface'
import { getErrorMessage } from '../../services/errors'
import { sendQuoteRequest } from '../../services/quoteRequestService'
import { maskPhone } from '../../utils/masks'
import { EMPTY_QUOTE_REQUEST, hasQuoteRequestErrors, isQuoteDeadline, validateQuoteRequest } from '../../utils/quoteRequestValidation'
import { Button } from '../Button'
import { SelectField } from '../SelectField'
import { TextAreaField } from '../TextAreaField'
import { TextField } from '../TextField'
import styles from './QuoteRequestForm.module.scss'

const FIELD_ORDER: (keyof QuoteRequestFormValues)[] = [
  'clientName',
  'serviceName',
  'description',
  'city',
  'neighborhood',
  'whatsapp',
  'phone',
  'deadline',
]

const fieldId = (field: keyof QuoteRequestFormValues) => `quote-${field}`

interface QuoteRequestFormProps {
  professional: Professional
  onSent: (request: QuoteRequest) => void
  onCancel: () => void
}

/** Formulário de pedido de orçamento enviado ao profissional. */
export function QuoteRequestForm({ professional, onSent, onCancel }: QuoteRequestFormProps) {
  const [values, setValues] = useState<QuoteRequestFormValues>({ ...EMPTY_QUOTE_REQUEST, city: professional.location.city })
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)
  const errors = submitted ? validateQuoteRequest(values) : {}

  const serviceOptions = [
    ...professional.services.map((service) => ({ value: service.name, label: service.name })),
    { value: OTHER_SERVICE_LABEL, label: OTHER_SERVICE_LABEL },
  ]

  function update<K extends keyof QuoteRequestFormValues>(field: K, value: QuoteRequestFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setServerError('')
    const currentErrors = validateQuoteRequest(values)
    if (hasQuoteRequestErrors(currentErrors)) {
      const first = FIELD_ORDER.find((field) => currentErrors[field])
      if (first) document.getElementById(fieldId(first))?.focus()
      return
    }

    setSending(true)
    try {
      onSent(await sendQuoteRequest(professional.id, values))
    } catch (error) {
      setServerError(getErrorMessage(error, 'Não foi possível enviar sua solicitação. Tente novamente.'))
      setSending(false)
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
      <TextField
        id={fieldId('clientName')}
        label="Seu nome"
        autoComplete="name"
        value={values.clientName}
        onChange={(event) => update('clientName', event.target.value)}
        error={errors.clientName}
        className={styles.full}
      />
      <SelectField
        id={fieldId('serviceName')}
        label="Serviço"
        placeholder="Escolha o serviço"
        options={serviceOptions}
        value={values.serviceName}
        onChange={(event) => update('serviceName', event.target.value)}
        error={errors.serviceName}
        className={styles.full}
      />
      <TextAreaField
        id={fieldId('description')}
        label="Descreva o que você precisa"
        hint="Conte detalhes como tamanho do local, problema e melhor horário."
        value={values.description}
        onChange={(event) => update('description', event.target.value)}
        error={errors.description}
        maxLength={QUOTE_LIMITS.description.max}
        showCounter
        rows={4}
        className={styles.full}
      />
      <TextField
        id={fieldId('city')}
        label="Cidade"
        autoComplete="address-level2"
        value={values.city}
        onChange={(event) => update('city', event.target.value)}
        error={errors.city}
      />
      <TextField
        id={fieldId('neighborhood')}
        label="Bairro"
        value={values.neighborhood}
        onChange={(event) => update('neighborhood', event.target.value)}
        error={errors.neighborhood}
      />
      <TextField
        id={fieldId('whatsapp')}
        label="WhatsApp"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="(00) 00000-0000"
        value={values.whatsapp}
        onChange={(event) => update('whatsapp', maskPhone(event.target.value))}
        error={errors.whatsapp}
      />
      <TextField
        id={fieldId('phone')}
        label="Telefone"
        optional
        type="tel"
        inputMode="tel"
        placeholder="(00) 0000-0000"
        value={values.phone}
        onChange={(event) => update('phone', maskPhone(event.target.value))}
        error={errors.phone}
      />
      <SelectField
        id={fieldId('deadline')}
        label="Prazo"
        placeholder="Para quando você precisa?"
        options={QUOTE_DEADLINE_OPTIONS}
        value={values.deadline}
        onChange={(event) => update('deadline', isQuoteDeadline(event.target.value) ? event.target.value : '')}
        error={errors.deadline}
        className={styles.full}
      />

      <p className={[styles.privacy, styles.full].join(' ')}>
        Seus dados serão enviados somente para {professional.name}, que entrará em contato pelo WhatsApp ou telefone.
      </p>

      {serverError && (
        <p className={[styles.error, styles.full].join(' ')} role="alert">
          {serverError}
        </p>
      )}

      <div className={[styles.actions, styles.full].join(' ')}>
        <Button variant="secondary" onClick={onCancel} disabled={sending}>
          Cancelar
        </Button>
        <Button type="submit" icon="mail" disabled={sending} aria-busy={sending}>
          {sending ? 'Enviando…' : 'Enviar solicitação'}
        </Button>
      </div>
    </form>
  )
}
