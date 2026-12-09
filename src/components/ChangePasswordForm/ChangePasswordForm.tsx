import { useState, type FormEvent } from 'react'
import { showToast } from '../../hooks/useToast'
import { changePassword } from '../../services/authService'
import { getErrorMessage } from '../../services/errors'
import { isValidPassword } from '../../utils/validators'
import { Button } from '../Button'
import { PasswordChecklist } from '../PasswordChecklist'
import { PasswordField } from '../PasswordField'
import styles from './ChangePasswordForm.module.scss'

interface PasswordErrors {
  current?: string
  next?: string
  confirm?: string
}

/** Troca de senha do usuário autenticado (simulação). */
export function ChangePasswordForm() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  const errors: PasswordErrors = {}
  if (submitted) {
    if (!current) errors.current = 'Informe a senha atual.'
    if (!isValidPassword(next)) errors.next = 'A nova senha não atende aos requisitos.'
    else if (next === current) errors.next = 'A nova senha deve ser diferente da atual.'
    if (confirm !== next) errors.confirm = 'As senhas não coincidem.'
  }
  if (serverError) errors.current = serverError

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setServerError('')
    if (!current || !isValidPassword(next) || next === current || confirm !== next) return

    setSaving(true)
    try {
      await changePassword(current, next)
      showToast('Senha alterada com sucesso.')
      setCurrent('')
      setNext('')
      setConfirm('')
      setSubmitted(false)
    } catch (error) {
      setServerError(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <PasswordField
        id="change-password-current"
        label="Senha atual"
        autoComplete="current-password"
        value={current}
        onChange={(event) => setCurrent(event.target.value)}
        error={errors.current}
        className={styles.full}
      />
      <PasswordField
        id="change-password-new"
        label="Nova senha"
        autoComplete="new-password"
        value={next}
        onChange={(event) => setNext(event.target.value)}
        error={errors.next}
      />
      <PasswordField
        id="change-password-confirm"
        label="Confirmar nova senha"
        autoComplete="new-password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
        error={errors.confirm}
      />
      <PasswordChecklist password={next} className={styles.full} />
      <div className={[styles.actions, styles.full].join(' ')}>
        <Button type="submit" icon="lock" disabled={saving} aria-busy={saving}>
          {saving ? 'Salvando…' : 'Alterar senha'}
        </Button>
      </div>
    </form>
  )
}
