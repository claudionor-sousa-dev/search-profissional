import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { REGISTRATION_STEPS } from '../config/registrationOptions'
import type {
  ImageUpload,
  ProviderRegistrationData,
  RegistrationErrors,
  RegistrationField,
} from '../interfaces/ProviderRegistrationInterface'
import { login } from '../services/authService'
import { getErrorMessage } from '../services/errors'
import { submitProviderRegistration } from '../services/registrationService'
import { validateRegistrationStep } from '../utils/registrationValidation'

export type RegistrationStatus = 'editing' | 'submitting' | 'success' | 'error'

const INITIAL_DATA: ProviderRegistrationData = {
  providerType: 'autonomo',
  name: '',
  document: '',
  email: '',
  phone: '',
  whatsapp: '',
  whatsappSameAsPhone: false,
  password: '',
  confirmPassword: '',
  businessName: '',
  categoryId: '',
  services: [],
  description: '',
  experience: '',
  cep: '',
  state: '',
  city: '',
  neighborhood: '',
  coverage: '',
  serviceRegion: '',
  profilePhoto: null,
  gallery: [],
  acceptedTerms: false,
}

export const LAST_STEP = REGISTRATION_STEPS.length - 1

/** Id do elemento de cada campo no DOM (usado para levar o foco ao primeiro erro). */
export function getRegistrationFieldId(field: RegistrationField): string {
  return `registration-${field}`
}

function createImageUpload(file: File): ImageUpload {
  return { id: crypto.randomUUID(), file, previewUrl: URL.createObjectURL(file) }
}

function focusField(field: RegistrationField) {
  const element = document.getElementById(getRegistrationFieldId(field))
  if (!element) return
  const focusable = element.matches('input, select, textarea, button')
    ? element
    : element.querySelector<HTMLElement>('input, select, textarea, button')
  focusable?.focus()
}

/** Estado e regras do cadastro de prestador em etapas. */
export function useProviderRegistration() {
  const [data, setData] = useState<ProviderRegistrationData>(INITIAL_DATA)
  const [step, setStep] = useState(0)
  const [furthestStep, setFurthestStep] = useState(0)
  const [touched, setTouched] = useState<ReadonlySet<RegistrationField>>(new Set())
  const [attemptedSteps, setAttemptedSteps] = useState<ReadonlySet<number>>(new Set())
  const [status, setStatus] = useState<RegistrationStatus>('editing')
  const [submitError, setSubmitError] = useState('')

  // Referência aos dados mais recentes, para gerenciar as URLs de pré-visualização das imagens.
  const dataRef = useRef(data)
  useEffect(() => {
    dataRef.current = data
  }, [data])

  // Libera as URLs de pré-visualização quando a página é desmontada.
  useEffect(
    () => () => {
      const { profilePhoto, gallery } = dataRef.current
      ;[...(profilePhoto ? [profilePhoto] : []), ...gallery].forEach((image) => URL.revokeObjectURL(image.previewUrl))
    },
    [],
  )

  const stepErrors = useMemo(() => validateRegistrationStep(step, data), [step, data])

  // Erros só aparecem depois que o campo foi visitado ou após tentar avançar.
  const visibleErrors = useMemo<RegistrationErrors>(() => {
    if (attemptedSteps.has(step)) return stepErrors
    const entries = Object.entries(stepErrors).filter(([field]) => touched.has(field as RegistrationField))
    return Object.fromEntries(entries)
  }, [attemptedSteps, step, stepErrors, touched])

  const updateField = useCallback(<K extends RegistrationField>(field: K, value: ProviderRegistrationData[K]) => {
    setData((current) => {
      const next = { ...current, [field]: value }
      // CPF e CNPJ têm formatos diferentes: ao trocar o tipo, o documento é limpo.
      if (field === 'providerType' && value !== current.providerType) next.document = ''
      return next
    })
  }, [])

  const markTouched = useCallback((field: RegistrationField) => {
    setTouched((current) => (current.has(field) ? current : new Set(current).add(field)))
  }, [])

  const goToStep = useCallback(
    (target: number) => {
      if (target >= 0 && target <= furthestStep) setStep(target)
    },
    [furthestStep],
  )

  /** Avança se a etapa atual for válida; senão, mostra os erros e foca o primeiro campo inválido. */
  const nextStep = useCallback(() => {
    const invalidFields = Object.keys(stepErrors) as RegistrationField[]
    if (invalidFields.length > 0) {
      setAttemptedSteps((current) => new Set(current).add(step))
      requestAnimationFrame(() => focusField(invalidFields[0]))
      return false
    }
    const target = Math.min(step + 1, LAST_STEP)
    setStep(target)
    setFurthestStep((current) => Math.max(current, target))
    return true
  }, [step, stepErrors])

  const previousStep = useCallback(() => setStep((current) => Math.max(current - 1, 0)), [])

  // Imagens: as URLs são criadas/liberadas fora das funções de atualização de estado,
  // que o React pode executar mais de uma vez.
  const setProfilePhoto = useCallback((file: File | null) => {
    const previous = dataRef.current.profilePhoto
    if (previous) URL.revokeObjectURL(previous.previewUrl)
    const upload = file ? createImageUpload(file) : null
    setData((current) => ({ ...current, profilePhoto: upload }))
  }, [])

  const addGalleryImages = useCallback((files: File[]) => {
    const uploads = files.map(createImageUpload)
    setData((current) => ({ ...current, gallery: [...current.gallery, ...uploads] }))
  }, [])

  const removeGalleryImage = useCallback((id: string) => {
    const removed = dataRef.current.gallery.find((image) => image.id === id)
    if (removed) URL.revokeObjectURL(removed.previewUrl)
    setData((current) => ({ ...current, gallery: current.gallery.filter((image) => image.id !== id) }))
  }, [])

  const submit = useCallback(async () => {
    const invalidFields = Object.keys(stepErrors) as RegistrationField[]
    if (invalidFields.length > 0) {
      setAttemptedSteps((current) => new Set(current).add(step))
      requestAnimationFrame(() => focusField(invalidFields[0]))
      return
    }
    setStatus('submitting')
    setSubmitError('')
    try {
      await submitProviderRegistration(data)
    } catch (error) {
      setSubmitError(getErrorMessage(error, 'Não foi possível concluir o cadastro. Tente novamente.'))
      setStatus('error')
      return
    }
    // Entra automaticamente na conta recém-criada (sessão sem "lembrar de mim").
    try {
      await login({ email: data.email, password: data.password, remember: false })
    } catch {
      // O cadastro foi criado; o prestador pode entrar depois pela tela de login.
    }
    setStatus('success')
  }, [data, step, stepErrors])

  return {
    data,
    step,
    furthestStep,
    status,
    submitError,
    errors: visibleErrors,
    isLastStep: step === LAST_STEP,
    updateField,
    markTouched,
    goToStep,
    nextStep,
    previousStep,
    setProfilePhoto,
    addGalleryImages,
    removeGalleryImage,
    submit,
  }
}
