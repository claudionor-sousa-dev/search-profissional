import { useState, type ChangeEvent, type DragEvent } from 'react'
import type { ImageUpload } from '../../interfaces/ProviderRegistrationInterface'
import { Icon } from '../Icon'
import styles from './ImageUploader.module.scss'

interface ImageUploaderProps {
  id: string
  label: string
  hint?: string
  /** single: uma imagem (ex.: foto de perfil); multiple: galeria. */
  mode: 'single' | 'multiple'
  images: ImageUpload[]
  onAdd: (files: File[]) => void
  onRemove: (id: string) => void
  acceptedTypes: readonly string[]
  maxSizeMb: number
  maxFiles?: number
  /** Imagens já salvas fora deste componente, que também contam para o limite. */
  existingCount?: number
}

/** Seleção de imagens por clique ou arrastar e soltar, com pré-visualização e remoção. */
export function ImageUploader({
  id,
  label,
  hint,
  mode,
  images,
  onAdd,
  onRemove,
  acceptedTypes,
  maxSizeMb,
  maxFiles = mode === 'single' ? 1 : Infinity,
  existingCount = 0,
}: ImageUploaderProps) {
  const [dragging, setDragging] = useState(false)
  const [message, setMessage] = useState('')
  const isSingle = mode === 'single'
  const total = images.length + existingCount
  const remaining = isSingle ? 1 : Math.max(maxFiles - total, 0)
  const canAdd = isSingle || remaining > 0

  function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return
    const files = Array.from(fileList)
    const valid = files.filter((file) => acceptedTypes.includes(file.type) && file.size <= maxSizeMb * 1024 * 1024)
    const accepted = valid.slice(0, remaining)

    const problems: string[] = []
    if (valid.length < files.length) {
      problems.push(`${files.length - valid.length} arquivo(s) ignorado(s): use JPG, PNG ou WEBP de até ${maxSizeMb} MB.`)
    }
    if (accepted.length < valid.length) {
      problems.push(`Limite de ${maxFiles} fotos atingido.`)
    }
    setMessage(problems.join(' '))
    if (accepted.length > 0) onAdd(accepted)
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    handleFiles(event.target.files)
    event.target.value = '' // permite escolher o mesmo arquivo novamente
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setDragging(false)
    if (canAdd) handleFiles(event.dataTransfer.files)
  }

  const input = (
    <input
      id={id}
      type="file"
      accept={acceptedTypes.join(',')}
      multiple={!isSingle}
      className="visually-hidden"
      onChange={handleChange}
      aria-label={label}
      aria-describedby={hint ? `${id}-hint` : undefined}
    />
  )

  const dropzone = (
    <label
      htmlFor={id}
      className={[styles.dropzone, dragging && styles.dragging, isSingle && styles.dropzoneSingle].filter(Boolean).join(' ')}
      onDragOver={(event) => {
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      {input}
      <span className={styles.dropIcon}>
        <Icon name="upload" size={22} />
      </span>
      <span className={styles.dropText}>
        <strong>Clique para escolher</strong> ou arraste {isSingle ? 'a imagem' : 'as imagens'} aqui
      </span>
      <span className={styles.dropHint}>
        JPG, PNG ou WEBP · até {maxSizeMb} MB{!isSingle && Number.isFinite(maxFiles) ? ` · até ${maxFiles} fotos` : ''}
      </span>
    </label>
  )

  const singleImage = isSingle ? images[0] : undefined

  return (
    <div className={styles.uploader}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        {!isSingle && Number.isFinite(maxFiles) && (
          <span className={styles.count}>
            {total}/{maxFiles}
          </span>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}

      {isSingle && singleImage ? (
        <div className={styles.single}>
          <img src={singleImage.previewUrl} alt="Pré-visualização da foto de perfil" className={styles.singlePreview} />
          <div className={styles.singleActions}>
            <p className={styles.fileName}>{singleImage.file.name}</p>
            <div className={styles.singleButtons}>
              <label htmlFor={id} className={styles.actionButton}>
                {input}
                <Icon name="upload" size={16} />
                Trocar
              </label>
              <button type="button" className={[styles.actionButton, styles.danger].join(' ')} onClick={() => onRemove(singleImage.id)}>
                <Icon name="trash" size={16} />
                Remover
              </button>
            </div>
          </div>
        </div>
      ) : (
        canAdd && dropzone
      )}

      {!isSingle && images.length > 0 && (
        <ul className={styles.grid} aria-label="Fotos selecionadas">
          {images.map((image, index) => (
            <li key={image.id} className={styles.thumb}>
              <img src={image.previewUrl} alt={`Foto ${index + 1}: ${image.file.name}`} />
              <button type="button" className={styles.remove} onClick={() => onRemove(image.id)}>
                <Icon name="close" size={16} strokeWidth={2.4} />
                <span className="visually-hidden">Remover foto {index + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className={styles.message} role="status">
        {message}
      </p>
    </div>
  )
}
