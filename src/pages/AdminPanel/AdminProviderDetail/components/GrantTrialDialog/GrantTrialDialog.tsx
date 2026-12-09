import { useState, type FormEvent } from 'react'
import { Button } from '../../../../../components/Button'
import { Dialog } from '../../../../../components/Dialog'
import { SelectField } from '../../../../../components/SelectField'
import { TextAreaField } from '../../../../../components/TextAreaField'
import { EXTRA_TRIAL_DAY_OPTIONS } from '../../../../../config/subscription'
import { pluralize } from '../../../../../utils/text'
import styles from './GrantTrialDialog.module.scss'

interface GrantTrialDialogProps {
  open: boolean
  providerName: string
  onClose: () => void
  /** Resolve `true` quando a concessão foi registrada. */
  onSubmit: (days: number, reason: string) => Promise<boolean>
}

const MIN_REASON_LENGTH = 5

function GrantTrialForm({ providerName, onClose, onSubmit }: Omit<GrantTrialDialogProps, 'open'>) {
  const [days, setDays] = useState(String(EXTRA_TRIAL_DAY_OPTIONS[1]))
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (reason.trim().length < MIN_REASON_LENGTH) {
      setError('Descreva o motivo da concessão (ele fica registrado no histórico).')
      document.getElementById('grant-trial-reason')?.focus()
      return
    }
    setError('')
    setSaving(true)
    const ok = await onSubmit(Number(days), reason.trim())
    setSaving(false)
    if (ok) onClose()
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <p className={styles.intro}>
        Os dias são somados ao período gratuito de <strong>{providerName}</strong> (a partir de agora, se o teste já
        terminou). A ação fica registrada com seu nome e o motivo.
      </p>
      <SelectField
        id="grant-trial-days"
        label="Dias adicionais"
        options={EXTRA_TRIAL_DAY_OPTIONS.map((value) => ({ value: String(value), label: pluralize(value, 'dia', 'dias') }))}
        value={days}
        onChange={(event) => setDays(event.target.value)}
      />
      <TextAreaField
        id="grant-trial-reason"
        label="Motivo"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        error={error}
        rows={3}
        maxLength={200}
        placeholder="Ex.: instabilidade na plataforma durante o período de teste"
      />
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button type="submit" icon="calendar" disabled={saving} aria-busy={saving}>
          {saving ? 'Registrando…' : 'Conceder dias'}
        </Button>
      </div>
    </form>
  )
}

/** Janela para conceder dias gratuitos adicionais a um prestador. */
export function GrantTrialDialog({ open, ...props }: GrantTrialDialogProps) {
  return (
    <Dialog open={open} onClose={props.onClose} title="Conceder período gratuito adicional">
      {open && <GrantTrialForm {...props} />}
    </Dialog>
  )
}
