import { RadioCardGroup } from '../../../../components/RadioCardGroup'
import { SelectField } from '../../../../components/SelectField'
import { TextField } from '../../../../components/TextField'
import { BRAZILIAN_STATES, COVERAGE_OPTIONS } from '../../../../config/registrationOptions'
import { getRegistrationFieldId as fieldId } from '../../../../hooks/useProviderRegistration'
import type { RegistrationStepProps } from '../../../../interfaces/ProviderRegistrationInterface'
import { maskCep } from '../../../../utils/masks'
import { isValidCep } from '../../../../utils/validators'
import styles from './LocationStep.module.scss'

export function LocationStep({ data, errors, onChange, onBlur }: RegistrationStepProps) {
  return (
    <div className={styles.grid}>
      <TextField
        id={fieldId('cep')}
        label="CEP"
        value={data.cep}
        onChange={(event) => onChange('cep', maskCep(event.target.value))}
        onBlur={() => onBlur('cep')}
        error={errors.cep}
        isValid={isValidCep(data.cep)}
        inputMode="numeric"
        autoComplete="postal-code"
        placeholder="00000-000"
      />

      <SelectField
        id={fieldId('state')}
        label="Estado"
        value={data.state}
        onChange={(event) => {
          onChange('state', event.target.value)
          onBlur('state')
        }}
        onBlur={() => onBlur('state')}
        error={errors.state}
        options={BRAZILIAN_STATES}
        placeholder="Selecione o estado"
        autoComplete="address-level1"
      />

      <TextField
        id={fieldId('city')}
        label="Cidade"
        value={data.city}
        onChange={(event) => onChange('city', event.target.value)}
        onBlur={() => onBlur('city')}
        error={errors.city}
        autoComplete="address-level2"
        placeholder="Ex.: Campinas"
        maxLength={80}
      />

      <TextField
        id={fieldId('neighborhood')}
        label="Bairro"
        optional
        value={data.neighborhood}
        onChange={(event) => onChange('neighborhood', event.target.value)}
        autoComplete="address-level3"
        placeholder="Ex.: Centro"
        maxLength={80}
      />

      <RadioCardGroup
        id={fieldId('coverage')}
        name="coverage"
        legend="Onde você atende?"
        options={COVERAGE_OPTIONS}
        value={data.coverage}
        onChange={(value) => {
          onChange('coverage', value)
          onBlur('coverage')
        }}
        error={errors.coverage}
        className={styles.full}
      />

      <TextField
        id={fieldId('serviceRegion')}
        label="Região de atendimento"
        optional
        value={data.serviceRegion}
        onChange={(event) => onChange('serviceRegion', event.target.value)}
        placeholder="Ex.: Zona Sul, Centro, Valinhos e Vinhedo"
        hint="Cite bairros ou cidades onde você atende, para os clientes saberem se você chega até eles."
        maxLength={160}
        className={styles.full}
      />
    </div>
  )
}
