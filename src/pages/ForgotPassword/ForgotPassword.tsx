import { useState, type FormEvent } from 'react'
import { AuthLayout } from '../../components/AuthLayout'
import { Button, ButtonLink } from '../../components/Button'
import { Icon } from '../../components/Icon'
import { TextField } from '../../components/TextField'
import { ROUTES } from '../../config/app'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { requestPasswordReset } from '../../services/authService'
import { isValidEmail } from '../../utils/validators'
import styles from './ForgotPassword.module.scss'

export function ForgotPassword() {
  useDocumentTitle('Recuperar senha')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isValidEmail(email)) {
      setError(email.trim() ? 'Informe um e-mail válido.' : 'Informe seu e-mail.')
      document.getElementById('forgot-email')?.focus()
      return
    }
    setError('')
    setStatus('sending')
    await requestPasswordReset(email)
    setStatus('sent')
  }

  return (
    <AuthLayout>
      <div className={styles.card}>
        {status === 'sent' ? (
          <div className={styles.sent} role="status">
            <span className={styles.icon}>
              <Icon name="mail" size={28} />
            </span>
            <h1 className={styles.title}>Verifique seu e-mail</h1>
            <p className={styles.text}>
              Se existir uma conta para <strong>{email}</strong>, você receberá as instruções para criar uma nova senha.
            </p>
            <p className={styles.demoNote}>
              Versão de demonstração: nenhum e-mail é enviado de verdade. Use as contas de demonstração da tela de login.
            </p>
            <ButtonLink to={ROUTES.login} icon="arrowLeft" fullWidth>
              Voltar para o login
            </ButtonLink>
          </div>
        ) : (
          <>
            <h1 className={styles.title}>Esqueceu sua senha?</h1>
            <p className={styles.text}>Informe o e-mail da sua conta e enviaremos as instruções para criar uma nova senha.</p>
            <form className={styles.form} noValidate onSubmit={handleSubmit}>
              <TextField
                id="forgot-email"
                label="E-mail"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="nome@exemplo.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                error={error}
              />
              <Button type="submit" size="lg" fullWidth icon="mail" disabled={status === 'sending'} aria-busy={status === 'sending'}>
                {status === 'sending' ? 'Enviando…' : 'Enviar instruções'}
              </Button>
            </form>
            <ButtonLink to={ROUTES.login} variant="ghost" icon="arrowLeft" fullWidth className={styles.back}>
              Voltar para o login
            </ButtonLink>
          </>
        )}
      </div>
    </AuthLayout>
  )
}
