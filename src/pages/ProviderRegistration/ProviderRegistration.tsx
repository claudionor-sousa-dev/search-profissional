import { useEffect, useRef, type FormEvent } from 'react'
import { Button } from '../../components/Button'
import { Container } from '../../components/Container'
import { Icon, type IconName } from '../../components/Icon'
import { StepProgress } from '../../components/StepProgress'
import { REGISTRATION_STEPS } from '../../config/registrationOptions'
import { TRIAL_DAYS } from '../../config/subscription'
import { useAsync } from '../../hooks/useAsync'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useProviderRegistration } from '../../hooks/useProviderRegistration'
import { getActiveCategories } from '../../services/categoryService'
import { LocationStep } from './components/LocationStep'
import { PersonalStep } from './components/PersonalStep'
import { PortfolioStep } from './components/PortfolioStep'
import { ProfessionalStep } from './components/ProfessionalStep'
import { RegistrationSuccess } from './components/RegistrationSuccess'
import { ReviewStep } from './components/ReviewStep'
import styles from './ProviderRegistration.module.scss'

const STEP_DESCRIPTIONS = [
  'Conte quem você é e como os clientes podem falar com você.',
  'Mostre sua área de atuação e os serviços que você oferece.',
  'Informe onde você está e até onde costuma atender.',
  'Adicione sua foto e imagens dos trabalhos que já realizou.',
  'Confira as informações antes de criar seu perfil.',
]

const BENEFITS: { icon: IconName; text: string }[] = [
  { icon: 'user', text: `Cadastro gratuito e ${TRIAL_DAYS} dias grátis de divulgação` },
  { icon: 'image', text: 'Vitrine com fotos dos seus trabalhos' },
  { icon: 'whatsapp', text: 'Contatos direto no seu WhatsApp' },
]

export function ProviderRegistration() {
  useDocumentTitle('Cadastro de profissional')

  const {
    data,
    step,
    furthestStep,
    status,
    submitError,
    errors,
    isLastStep,
    updateField,
    markTouched,
    goToStep,
    nextStep,
    previousStep,
    setProfilePhoto,
    addGalleryImages,
    removeGalleryImage,
    submit,
  } = useProviderRegistration()

  const categoriesRequest = useAsync(getActiveCategories)
  const categories = categoriesRequest.state.status === 'success' ? categoriesRequest.state.data : []

  const titleRef = useRef<HTMLHeadingElement>(null)
  const isFirstRender = useRef(true)

  // A cada troca de etapa, leva o foco e a rolagem para o título do cartão.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const title = titleRef.current
    if (!title) return
    title.focus({ preventScroll: true })
    title.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [step])

  const isSubmitting = status === 'submitting'

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    if (isLastStep) void submit()
    else nextStep()
  }

  const stepProps = { data, errors, onChange: updateField, onBlur: markTouched }

  function renderStep() {
    switch (step) {
      case 0:
        return <PersonalStep {...stepProps} />
      case 1:
        return (
          <ProfessionalStep
            {...stepProps}
            categories={categories}
            categoriesLoading={categoriesRequest.state.status === 'loading'}
          />
        )
      case 2:
        return <LocationStep {...stepProps} />
      case 3:
        return (
          <PortfolioStep
            profilePhoto={data.profilePhoto}
            gallery={data.gallery}
            onProfilePhotoChange={setProfilePhoto}
            onGalleryAdd={addGalleryImages}
            onGalleryRemove={removeGalleryImage}
          />
        )
      default:
        return (
          <ReviewStep
            data={data}
            categories={categories}
            errors={errors}
            onAcceptTermsChange={(accepted) => updateField('acceptedTerms', accepted)}
            onEditStep={goToStep}
          />
        )
    }
  }

  return (
    <>
      <section className={styles.intro}>
        <Container className={styles.introInner}>
          <p className={styles.eyebrow}>
            <Icon name="megaphone" size={16} />
            Área do profissional
          </p>
          <h1 className={styles.title}>Divulgue seus serviços e conquiste novos clientes!</h1>
          <p className={styles.lead}>
            Crie seu perfil profissional, mostre seus trabalhos e receba contatos de clientes interessados diretamente
            pelo WhatsApp.
          </p>
          <ul className={styles.benefits}>
            {BENEFITS.map((benefit) => (
              <li key={benefit.text}>
                <Icon name={benefit.icon} size={18} />
                {benefit.text}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Container className={styles.body}>
        {status === 'success' ? (
          <div className={styles.card}>
            <RegistrationSuccess name={data.name} />
          </div>
        ) : (
          <>
            <StepProgress
              steps={REGISTRATION_STEPS}
              currentStep={step}
              furthestStep={furthestStep}
              onStepClick={goToStep}
              label="Etapas do cadastro"
            />

            <form className={styles.card} noValidate onSubmit={handleSubmit}>
              <header className={styles.cardHeader}>
                <p className={styles.stepCounter}>
                  Etapa {step + 1} de {REGISTRATION_STEPS.length}
                </p>
                <h2 ref={titleRef} tabIndex={-1} className={styles.stepTitle}>
                  {REGISTRATION_STEPS[step].title}
                </h2>
                <p className={styles.stepDescription}>{STEP_DESCRIPTIONS[step]}</p>
                {step < 3 && (
                  <p className={styles.requiredNote}>
                    Todos os campos são obrigatórios, exceto os indicados como opcionais.
                  </p>
                )}
              </header>

              {renderStep()}

              {status === 'error' && (
                <p className={styles.error} role="alert">
                  <Icon name="alert" size={18} />
                  {submitError}
                </p>
              )}

              <div className={styles.actions}>
                {step > 0 && (
                  <Button variant="secondary" icon="arrowLeft" onClick={previousStep} disabled={isSubmitting}>
                    Voltar
                  </Button>
                )}
                {isLastStep ? (
                  <Button type="submit" icon="check" disabled={isSubmitting} aria-busy={isSubmitting} className={styles.next}>
                    {isSubmitting ? 'Finalizando…' : 'Finalizar cadastro'}
                  </Button>
                ) : (
                  <Button type="submit" icon="arrowRight" iconPosition="end" className={styles.next}>
                    Avançar
                  </Button>
                )}
              </div>
            </form>
          </>
        )}
      </Container>
    </>
  )
}
