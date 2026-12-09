import { useState, type ChangeEvent } from 'react'
import { IMAGE_RULES } from '../../config/registrationOptions'
import type { ProviderType } from '../../interfaces/ProfessionalInterface'
import { PROFILE_PHOTO_SIZE, resizeImageToDataUrl } from '../../utils/image'
import { Avatar } from '../Avatar'
import { Icon } from '../Icon'
import styles from './ProfilePhotoEditor.module.scss'

interface ProfilePhotoEditorProps {
  id: string
  name: string
  type: ProviderType
  photoUrl: string | null
  /** Deve tratar os próprios erros e resolver `true` quando salvar. */
  onChange: (photoUrl: string | null) => Promise<boolean>
}

/** Foto de perfil ou logotipo, com troca e remoção. */
export function ProfilePhotoEditor({ id, name, type, photoUrl, onChange }: ProfilePhotoEditorProps) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const isCompany = type === 'empresa'

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!IMAGE_RULES.acceptedTypes.includes(file.type as (typeof IMAGE_RULES.acceptedTypes)[number]) || file.size > IMAGE_RULES.maxSizeMb * 1024 * 1024) {
      setMessage(`Use uma imagem JPG, PNG ou WEBP de até ${IMAGE_RULES.maxSizeMb} MB.`)
      return
    }
    setMessage('')
    setBusy(true)
    try {
      await onChange(await resizeImageToDataUrl(file, PROFILE_PHOTO_SIZE))
    } catch {
      setMessage('Não foi possível processar esta imagem. Tente outra.')
    } finally {
      setBusy(false)
    }
  }

  async function handleRemove() {
    setBusy(true)
    await onChange(null)
    setBusy(false)
  }

  return (
    <div className={styles.editor}>
      <Avatar name={name} photoUrl={photoUrl ?? undefined} size="xl" shape={isCompany ? 'square' : 'circle'} />
      <div className={styles.text}>
        <p className={styles.title}>{isCompany ? 'Logotipo da empresa' : 'Foto de perfil'}</p>
        <p className={styles.hint}>
          {photoUrl ? 'Esta imagem aparece no seu perfil e nos resultados de busca.' : 'Perfis com foto transmitem mais confiança.'}
          {' '}JPG, PNG ou WEBP, até {IMAGE_RULES.maxSizeMb} MB.
        </p>
        <div className={styles.actions}>
          <label htmlFor={id} className={[styles.button, busy && styles.disabled].filter(Boolean).join(' ')}>
            <input
              id={id}
              type="file"
              accept={IMAGE_RULES.acceptedTypes.join(',')}
              className="visually-hidden"
              onChange={(event) => void handleFile(event)}
              disabled={busy}
            />
            <Icon name="upload" size={16} />
            {photoUrl ? 'Trocar imagem' : 'Enviar imagem'}
          </label>
          {photoUrl && (
            <button type="button" className={[styles.button, styles.danger].join(' ')} onClick={() => void handleRemove()} disabled={busy}>
              <Icon name="trash" size={16} />
              Remover
            </button>
          )}
        </div>
        <p className={styles.message} role="status">
          {busy ? 'Salvando imagem…' : message}
        </p>
      </div>
    </div>
  )
}
