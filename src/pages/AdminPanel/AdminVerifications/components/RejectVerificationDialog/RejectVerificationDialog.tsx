import { useState, type FormEvent } from 'react'
import { Button } from '../../../../../components/Button'
import { Dialog } from '../../../../../components/Dialog'
import { TextAreaField } from '../../../../../components/TextAreaField'
import { REJECTION_REASON_LIMITS } from '../../../../../config/verificationOptions'
import { validateRejectionReason } from '../../../../../utils/verification'
import styles from './RejectVerificationDialog.module.scss'

interface RejectVerificationDialogProps {
  /** Prestador em análise; null fecha a janela. */
  providerName: string | null
  onClose: () => void
  /** Deve tratar os próprios erros e resolver `true` quando rejeitar. */
  onSubmit: (reason: string) => Promise<boolean>
}

function RejectForm({ onClose, onSubmit }: Omit<RejectVerificationDialogProps, 'providerName'>) {
  const [reason, setReason] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const error = submitted ? validateRejectionReason(reason) : null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (validateRejectionReason(reason)) {
      document.getElementById('reject-verification-reason')?.focus()
      return
    }
    setSaving(true)
    const ok = await onSubmit(reason)
    setSaving(false)
    if (ok) onClose()
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <TextAreaField
        id="reject-verification-reason"
        label="Motivo"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        error={error ?? undefined}
        maxLength={REJECTION_REASON_LIMITS.max}
        showCounter
        rows={4}
        hint="O prestador verá este texto no painel. Explique o que precisa ser corrigido."
      />
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button type="submit" variant="danger" disabled={saving} aria-busy={saving}>
          {saving ? 'Aguarde…' : 'Rejeitar pedido'}
        </Button>
      </div>
    </form>
  )
}

/** Rejeição de um pedido de verificação, com motivo obrigatório. */
export function RejectVerificationDialog({ providerName, onClose, onSubmit }: RejectVerificationDialogProps) {
  return (
    <Dialog
      open={providerName !== null}
      onClose={onClose}
      title={`Rejeitar a verificação de ${providerName ?? ''}`}
      description="O status volta para rejeitado e o prestador poderá corrigir os dados e solicitar de novo."
    >
      {providerName !== null && <RejectForm onClose={onClose} onSubmit={onSubmit} />}
    </Dialog>
  )
}
