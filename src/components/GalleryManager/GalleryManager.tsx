import { useState, type FormEvent } from 'react'
import { IMAGE_RULES } from '../../config/registrationOptions'
import type { GalleryItem } from '../../interfaces/ProfessionalInterface'
import { createId } from '../../utils/crypto'
import { GALLERY_PHOTO_SIZE, resizeImageToDataUrl } from '../../utils/image'
import { Button } from '../Button'
import { ConfirmDialog } from '../ConfirmDialog'
import { Dialog } from '../Dialog'
import { Icon, type IconName } from '../Icon'
import { ImageUploader } from '../ImageUploader'
import { TextField } from '../TextField'
import styles from './GalleryManager.module.scss'

interface GalleryManagerProps {
  idPrefix: string
  items: GalleryItem[]
  /** Ilustração para itens sem foto (dados de exemplo). */
  placeholderIcon: IconName
  /** Deve tratar os próprios erros e resolver `true` quando salvar. */
  onSave: (items: GalleryItem[]) => Promise<boolean>
  maxItems?: number
}

/** Gerenciamento da galeria de trabalhos: adicionar, legendar e remover fotos. */
export function GalleryManager({ idPrefix, items, placeholderIcon, onSave, maxItems = 12 }: GalleryManagerProps) {
  const [processing, setProcessing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<GalleryItem | null>(null)
  const [caption, setCaption] = useState('')
  const [removing, setRemoving] = useState<GalleryItem | null>(null)

  async function save(next: GalleryItem[]) {
    setSaving(true)
    const ok = await onSave(next)
    setSaving(false)
    return ok
  }

  async function handleAdd(files: File[]) {
    setProcessing(true)
    try {
      const urls = await Promise.all(files.map((file) => resizeImageToDataUrl(file, GALLERY_PHOTO_SIZE)))
      const added = urls.map((imageUrl, index) => ({
        id: createId('g-'),
        title: `Trabalho ${items.length + index + 1}`,
        imageUrl,
      }))
      await save([...items, ...added])
    } finally {
      setProcessing(false)
    }
  }

  async function handleCaptionSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) return
    const title = caption.trim() || editing.title
    const ok = await save(items.map((item) => (item.id === editing.id ? { ...item, title } : item)))
    if (ok) setEditing(null)
  }

  async function confirmRemove() {
    if (!removing) return
    const ok = await save(items.filter((item) => item.id !== removing.id))
    if (ok) setRemoving(null)
  }

  return (
    <div className={styles.manager}>
      <ImageUploader
        id={`${idPrefix}-gallery-upload`}
        label="Adicionar fotos"
        hint="As imagens são reduzidas automaticamente antes de salvar."
        mode="multiple"
        images={[]}
        onAdd={(files) => void handleAdd(files)}
        onRemove={() => undefined}
        acceptedTypes={IMAGE_RULES.acceptedTypes}
        maxSizeMb={IMAGE_RULES.maxSizeMb}
        maxFiles={maxItems}
        existingCount={items.length}
      />

      {(processing || saving) && (
        <p className={styles.status} role="status">
          <span className={styles.spinner} aria-hidden="true" />
          {processing ? 'Processando imagens…' : 'Salvando…'}
        </p>
      )}

      {items.length === 0 ? (
        <p className={styles.empty}>Nenhuma foto publicada ainda. Fotos de trabalhos reais aumentam a confiança dos clientes.</p>
      ) : (
        <ul className={styles.grid} aria-label="Fotos da galeria">
          {items.map((item) => (
            <li key={item.id} className={styles.card}>
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.title} className={styles.image} loading="lazy" />
              ) : (
                <div className={styles.placeholder} aria-hidden="true">
                  <Icon name={placeholderIcon} size={36} strokeWidth={1.4} />
                </div>
              )}
              <div className={styles.cardBody}>
                <p className={styles.caption}>{item.title}</p>
                <div className={styles.cardActions}>
                  <button
                    type="button"
                    className={styles.iconButton}
                    onClick={() => {
                      setEditing(item)
                      setCaption(item.title)
                    }}
                  >
                    <Icon name="pencil" size={16} />
                    <span className="visually-hidden">Editar legenda de {item.title}</span>
                  </button>
                  <button type="button" className={[styles.iconButton, styles.danger].join(' ')} onClick={() => setRemoving(item)}>
                    <Icon name="trash" size={16} />
                    <span className="visually-hidden">Remover {item.title}</span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={editing !== null} onClose={() => setEditing(null)} title="Editar legenda" size="sm">
        <form noValidate onSubmit={handleCaptionSubmit} className={styles.captionForm}>
          <TextField
            id={`${idPrefix}-gallery-caption`}
            label="Legenda"
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            maxLength={80}
            hint="Descreva o trabalho. Ex.: Troca de quadro de energia."
            autoFocus
          />
          <div className={styles.captionActions}>
            <Button variant="secondary" onClick={() => setEditing(null)} disabled={saving}>
              Cancelar
            </Button>
            <Button type="submit" icon="check" disabled={saving} aria-busy={saving}>
              {saving ? 'Salvando…' : 'Salvar'}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={removing !== null}
        title="Remover foto?"
        description={
          <>
            A foto <strong>{removing?.title}</strong> será removida da galeria do perfil.
          </>
        }
        confirmLabel="Remover foto"
        tone="danger"
        busy={saving}
        onConfirm={() => void confirmRemove()}
        onCancel={() => setRemoving(null)}
      />
    </div>
  )
}
