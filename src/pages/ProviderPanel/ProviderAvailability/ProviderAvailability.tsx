import { useState, type FormEvent } from 'react'
import { AvailabilityBadge } from '../../../components/AvailabilityBadge'
import { Button } from '../../../components/Button'
import { Checkbox } from '../../../components/Checkbox'
import { Icon } from '../../../components/Icon'
import { PageHeader } from '../../../components/PageHeader'
import { RadioCardGroup } from '../../../components/RadioCardGroup'
import { SectionCard } from '../../../components/SectionCard'
import { SelectField } from '../../../components/SelectField'
import { Switch } from '../../../components/Switch'
import { TextField } from '../../../components/TextField'
import { AVAILABILITY_STATUS_OPTIONS, RESPONSE_TIME_OPTIONS, WEEKDAYS } from '../../../config/availabilityOptions'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useNow } from '../../../hooks/useNow'
import { useProviderPanel } from '../../../hooks/useProviderPanel'
import type { ProviderAvailability as Availability, ResponseTime, Weekday } from '../../../interfaces/AvailabilityInterface'
import { addDays } from '../../../utils/date'
import { toLocalDateKey, validateAvailability } from '../../../utils/availability'
import styles from './ProviderAvailability.module.scss'

// Segunda a domingo, a ordem mais comum na agenda de trabalho.
const DAY_ORDER = [...WEEKDAYS.slice(1), WEEKDAYS[0]]

function isResponseTime(value: string): value is ResponseTime {
  return RESPONSE_TIME_OPTIONS.some((option) => option.value === value)
}

function AvailabilityForm({ initial }: { initial: Availability }) {
  const { saveAccount } = useProviderPanel()
  const [values, setValues] = useState(initial)
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const errors = submitted ? validateAvailability(values) : {}
  const isDirty = JSON.stringify(values) !== JSON.stringify(initial)
  const now = useNow()
  const tomorrow = toLocalDateKey(new Date(addDays(now, 1)).getTime())

  function update<K extends keyof Availability>(field: K, value: Availability[K]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function toggleDay(day: Weekday, checked: boolean) {
    const days = checked ? [...values.workingDays, day] : values.workingDays.filter((item) => item !== day)
    update('workingDays', [...new Set(days)].sort((a, b) => a - b))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (Object.keys(validateAvailability(values)).length > 0) return

    setSaving(true)
    // A data de retorno só vale para a situação "em breve".
    const availability = { ...values, nextAvailableDate: values.status === 'em-breve' ? values.nextAvailableDate || null : null }
    if (await saveAccount({ availability }, 'Disponibilidade atualizada.')) {
      setValues(availability)
      setSubmitted(false)
    }
    setSaving(false)
  }

  return (
    <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
      <SectionCard title="Situação atual" description="Escolha como seu perfil aparece para os clientes agora.">
        <div className={styles.stack}>
          <RadioCardGroup
            id="availability-status"
            name="availability-status"
            legend="Situação"
            options={AVAILABILITY_STATUS_OPTIONS}
            value={values.status}
            onChange={(status) => update('status', status)}
            columns={3}
          />
          {values.status === 'em-breve' && (
            <TextField
              id="availability-next-date"
              label="Disponível a partir de"
              optional
              type="date"
              min={tomorrow}
              hint="Deixe em branco se ainda não souber a data."
              value={values.nextAvailableDate ?? ''}
              onChange={(event) => update('nextAvailableDate', event.target.value || null)}
              error={errors.nextAvailableDate}
              className={styles.date}
            />
          )}
          <p className={styles.preview}>
            <Icon name="eye" size={16} />
            Como aparece para os clientes hoje:
            <AvailabilityBadge availability={values} showDetail />
          </p>
        </div>
      </SectionCard>

      <SectionCard title="Dias e horários" description="Período em que você costuma atender.">
        <div className={styles.stack}>
          <fieldset
            className={styles.days}
            aria-describedby={errors.workingDays ? 'availability-days-error' : undefined}
          >
            <legend className={styles.legend}>Dias de atendimento</legend>
            <div className={styles.dayList}>
              {DAY_ORDER.map((day) => (
                <Checkbox
                  key={day.value}
                  id={`availability-day-${day.value}`}
                  checked={values.workingDays.includes(day.value)}
                  onChange={(checked) => toggleDay(day.value, checked)}
                >
                  {day.long.charAt(0).toUpperCase() + day.long.slice(1)}
                </Checkbox>
              ))}
            </div>
            {errors.workingDays && (
              <p id="availability-days-error" className={styles.error}>
                {errors.workingDays}
              </p>
            )}
          </fieldset>

          <div className={styles.hours}>
            <TextField
              id="availability-start"
              label="Início do atendimento"
              type="time"
              value={values.startTime}
              onChange={(event) => update('startTime', event.target.value)}
              error={errors.hours}
            />
            <TextField
              id="availability-end"
              label="Fim do atendimento"
              type="time"
              value={values.endTime}
              onChange={(event) => update('endTime', event.target.value)}
              aria-invalid={errors.hours ? true : undefined}
              aria-describedby={errors.hours ? 'availability-start-error' : undefined}
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Atendimento" description="Ajuda o cliente a saber o que esperar do contato.">
        <div className={styles.stack}>
          <SelectField
            id="availability-response-time"
            label="Prazo médio de resposta"
            options={RESPONSE_TIME_OPTIONS}
            value={values.responseTime}
            onChange={(event) => {
              if (isResponseTime(event.target.value)) update('responseTime', event.target.value)
            }}
            className={styles.select}
          />
          <Switch
            id="availability-emergency"
            label="Atendimento emergencial"
            description="Aceito chamados urgentes, inclusive fora do horário (ex.: vazamentos, falta de energia)."
            checked={values.emergency}
            onChange={(emergency) => update('emergency', emergency)}
          />
        </div>
      </SectionCard>

      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => setValues(initial)} disabled={!isDirty || saving}>
          Descartar
        </Button>
        <Button type="submit" icon="check" disabled={!isDirty || saving} aria-busy={saving}>
          {saving ? 'Salvando…' : 'Salvar disponibilidade'}
        </Button>
      </div>
    </form>
  )
}

export function ProviderAvailability() {
  useDocumentTitle('Disponibilidade')
  const { account } = useProviderPanel()

  return (
    <>
      <PageHeader
        title="Disponibilidade"
        description="Informe quando você atende. A situação aparece no seu perfil, nos resultados de busca e nos filtros."
      />
      <AvailabilityForm key={account.updatedAt} initial={account.availability} />
    </>
  )
}
