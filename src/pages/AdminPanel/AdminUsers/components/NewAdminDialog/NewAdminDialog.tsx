import { useState, type FormEvent } from 'react'
import { Button } from '../../../../../components/Button'
import { Dialog } from '../../../../../components/Dialog'
import { PasswordChecklist } from '../../../../../components/PasswordChecklist'
import { PasswordField } from '../../../../../components/PasswordField'
import { TextField } from '../../../../../components/TextField'
import type { NewAdminInput } from '../../../../../interfaces/UserInterface'
import { isValidEmail, isValidPassword } from '../../../../../utils/validators'
import styles from './NewAdminDialog.module.scss'

interface NewAdminDialogProps {
  open: boolean
  onClose: () => void
  /** Deve tratar os próprios erros e resolver `true` quando criar. */
  onSubmit: (input: NewAdminInput) => Promise<boolean>
}

type Errors = Partial<Record<keyof NewAdminInput, string>>

function validate(values: NewAdminInput): Errors {
  const errors: Errors = {}
  if (values.name.trim().length < 3) errors.name = 'Informe o nome completo.'
  if (!isValidEmail(values.email)) errors.email = 'Informe um e-mail válido.'
  if (!isValidPassword(values.password)) errors.password = 'A senha não atende aos requisitos.'
  return errors
}

function NewAdminForm({ onClose, onSubmit }: Omit<NewAdminDialogProps, 'open'>) {
  const [values, setValues] = useState<NewAdminInput>({ name: '', email: '', password: '' })
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const errors = submitted ? validate(values) : {}

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    const current = validate(values)
    const first = (Object.keys(current) as (keyof NewAdminInput)[])[0]
    if (first) {
      document.getElementById(`new-admin-${first}`)?.focus()
      return
    }
    setSaving(true)
    const ok = await onSubmit(values)
    setSaving(false)
    if (ok) onClose()
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <TextField
        id="new-admin-name"
        label="Nome completo"
        value={values.name}
        onChange={(event) => setValues({ ...values, name: event.target.value })}
        error={errors.name}
        autoComplete="off"
      />
      <TextField
        id="new-admin-email"
        label="E-mail"
        type="email"
        value={values.email}
        onChange={(event) => setValues({ ...values, email: event.target.value })}
        error={errors.email}
        autoComplete="off"
      />
      <PasswordField
        id="new-admin-password"
        label="Senha inicial"
        value={values.password}
        onChange={(event) => setValues({ ...values, password: event.target.value })}
        error={errors.password}
        autoComplete="new-password"
        hint="Compartilhe com a pessoa por um canal seguro e peça que ela altere no primeiro acesso."
      />
      <PasswordChecklist password={values.password} />
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button type="submit" icon="shield" disabled={saving} aria-busy={saving}>
          {saving ? 'Criando…' : 'Criar administrador'}
        </Button>
      </div>
    </form>
  )
}

/** Criação de administradores — disponível somente no painel administrativo. */
export function NewAdminDialog({ open, onClose, onSubmit }: NewAdminDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Novo administrador"
      description="Administradores têm acesso total ao painel: prestadores, categorias, usuários e configurações."
    >
      <NewAdminForm onClose={onClose} onSubmit={onSubmit} />
    </Dialog>
  )
}
