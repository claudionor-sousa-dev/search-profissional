import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/AuthLayout'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { Icon } from '../../components/Icon'
import { Logo } from '../../components/Logo'
import { PasswordField } from '../../components/PasswordField'
import { TextField } from '../../components/TextField'
import { ROUTES } from '../../config/app'
import { DEMO_ACCOUNTS } from '../../config/demoAccounts'
import { canAccessPath, ROLE_HOME } from '../../config/navigation'
import { useAuth } from '../../hooks/useAuth'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { showToast } from '../../hooks/useToast'
import { getErrorMessage } from '../../services/errors'
import { getFirstName } from '../../utils/text'
import { isValidEmail } from '../../utils/validators'
import styles from './Login.module.scss'

interface LoginErrors {
  email?: string
  password?: string
}

function validate(email: string, password: string): LoginErrors {
  const errors: LoginErrors = {}
  if (!email.trim()) errors.email = 'Informe seu e-mail.'
  else if (!isValidEmail(email)) errors.email = 'Informe um e-mail válido.'
  if (!password) errors.password = 'Informe sua senha.'
  return errors
}

export function Login() {
  useDocumentTitle('Entrar')
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState('')

  const errors = submitted ? validate(email, password) : {}

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setFormError('')
    const currentErrors = validate(email, password)
    if (currentErrors.email || currentErrors.password) {
      document.getElementById(currentErrors.email ? 'login-email' : 'login-password')?.focus()
      return
    }

    setLoading(true)
    try {
      const user = await login({ email, password, remember })
      showToast(`Olá, ${getFirstName(user.name)}! Que bom ter você de volta.`)
      navigate(from && canAccessPath(user.role, from) ? from : ROLE_HOME[user.role], { replace: true })
    } catch (error) {
      setFormError(getErrorMessage(error, 'Não foi possível entrar agora. Tente novamente.'))
      setLoading(false)
    }
  }

  function fillDemo(account: (typeof DEMO_ACCOUNTS)[keyof typeof DEMO_ACCOUNTS]) {
    setEmail(account.email)
    setPassword(account.password)
    setFormError('')
  }

  return (
    <AuthLayout>
      <div className={styles.card}>
        <div className={styles.mobileLogo}>
          <Logo />
        </div>
        <h1 className={styles.title}>Bem-vindo de volta!</h1>
        <p className={styles.subtitle}>Entre para gerenciar seu perfil, seus serviços e suas fotos.</p>

        {from && !formError && (
          <p className={styles.notice} role="status">
            <Icon name="lock" size={16} />
            Entre na sua conta para continuar.
          </p>
        )}

        {formError && (
          <p className={styles.error} role="alert">
            <Icon name="alert" size={18} />
            {formError}
          </p>
        )}

        <form className={styles.form} noValidate onSubmit={handleSubmit}>
          <TextField
            id="login-email"
            label="E-mail"
            type="email"
            autoComplete="username"
            inputMode="email"
            placeholder="nome@exemplo.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />
          <PasswordField
            id="login-password"
            label="Senha"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />

          <div className={styles.row}>
            <Checkbox id="login-remember" checked={remember} onChange={setRemember}>
              Lembrar de mim
            </Checkbox>
            <Link to={ROUTES.forgotPassword} className={styles.link}>
              Esqueci minha senha
            </Link>
          </div>

          <Button type="submit" size="lg" fullWidth icon="logIn" disabled={loading} aria-busy={loading}>
            {loading ? 'Entrando…' : 'Entrar'}
          </Button>
        </form>

        <p className={styles.signup}>
          Ainda não divulga seus serviços?{' '}
          <Link to={ROUTES.register} className={styles.link}>
            Criar conta de prestador
          </Link>
        </p>

        <section className={styles.demo} aria-labelledby="demo-title">
          <h2 id="demo-title" className={styles.demoTitle}>
            <Icon name="sparkles" size={16} />
            Acesso de demonstração
          </h2>
          <p className={styles.demoText}>
            Contas fictícias para testar os níveis de acesso. Clique para preencher o formulário.
          </p>
          <div className={styles.demoButtons}>
            {Object.values(DEMO_ACCOUNTS).map((account) => (
              <button key={account.email} type="button" className={styles.demoButton} onClick={() => fillDemo(account)}>
                <strong>{account.label}</strong>
                <span>
                  {account.email} · {account.password}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </AuthLayout>
  )
}
