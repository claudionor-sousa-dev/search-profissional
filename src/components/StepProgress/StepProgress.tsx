import { Icon } from '../Icon'
import styles from './StepProgress.module.scss'

interface StepProgressProps {
  steps: readonly { title: string; shortTitle: string }[]
  currentStep: number
  /** Etapa mais avançada já alcançada; etapas até ela podem ser revisitadas. */
  furthestStep: number
  onStepClick: (step: number) => void
  /** Nome acessível da navegação. */
  label?: string
}

/** Indicador visual de progresso entre etapas de um formulário. */
export function StepProgress({ steps, currentStep, furthestStep, onStepClick, label = 'Etapas' }: StepProgressProps) {
  const progress = steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 0

  return (
    <nav className={styles.progress} aria-label={label}>
      <p className={styles.summary}>
        <span>
          Etapa {currentStep + 1} de {steps.length}
        </span>
        <strong>{steps[currentStep].title}</strong>
      </p>

      <div className={styles.stepsWrapper}>
        <span className={styles.track} aria-hidden="true">
          <span className={styles.fill} style={{ width: `${progress}%` }} />
        </span>
        <ol className={styles.steps}>
          {steps.map((step, index) => {
            const isCurrent = index === currentStep
            const isDone = index < furthestStep && !isCurrent
            const canVisit = index <= furthestStep && !isCurrent
            const className = [styles.step, isCurrent && styles.current, isDone && styles.done].filter(Boolean).join(' ')
            const content = (
              <>
                <span className={styles.marker}>{isDone ? <Icon name="check" size={16} strokeWidth={2.6} /> : index + 1}</span>
                <span className={styles.label}>{step.shortTitle}</span>
              </>
            )
  
            return (
              <li key={step.title} className={className} aria-current={isCurrent ? 'step' : undefined}>
                {canVisit ? (
                  <button type="button" className={styles.button} onClick={() => onStepClick(index)}>
                    {content}
                    <span className="visually-hidden">: ir para {step.title}</span>
                  </button>
                ) : (
                  <span className={styles.button}>
                    {content}
                    {isCurrent && <span className="visually-hidden"> (etapa atual)</span>}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </nav>
  )
}
