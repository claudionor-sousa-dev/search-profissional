import { useState, type FormEvent } from 'react'
import type { ServiceOffering } from '../../interfaces/ServiceInterface'
import { normalizeText } from '../../utils/text'
import { Button } from '../Button'
import { ConfirmDialog } from '../ConfirmDialog'
import { Icon } from '../Icon'
import { StatusMessage } from '../StatusMessage'
import { TextAreaField } from '../TextAreaField'
import { TextField } from '../TextField'
import styles from './ServicesManager.module.scss'

interface ServicesManagerProps {
  idPrefix: string
  services: ServiceOffering[]
  /** Sugestões da categoria, adicionadas com um clique. */
  suggestions: string[]
  /** Deve tratar os próprios erros e resolver `true` quando salvar. */
  onSave: (services: ServiceOffering[]) => Promise<boolean>
  maxServices?: number
}

const LIMITS = { name: 60, description: 200 } as const

/** Editor: index do serviço em edição, 'new' para um novo ou null. */
type Editing = number | 'new' | null

/** Lista de serviços com inclusão, edição e remoção. */
export function ServicesManager({ idPrefix, services, suggestions, onSave, maxServices = 20 }: ServicesManagerProps) {
  const [editing, setEditing] = useState<Editing>(null)
  const [draft, setDraft] = useState<ServiceOffering>({ name: '', description: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [removing, setRemoving] = useState<number | null>(null)

  const isFull = services.length >= maxServices
  const hasService = (name: string, exceptIndex?: number) =>
    services.some((service, index) => index !== exceptIndex && normalizeText(service.name) === normalizeText(name))
  const pendingSuggestions = suggestions.filter((name) => !hasService(name))

  function startEditing(target: Editing) {
    setEditing(target)
    setError('')
    setDraft(typeof target === 'number' ? { ...services[target] } : { name: '', description: '' })
  }

  async function save(next: ServiceOffering[]) {
    setSaving(true)
    const ok = await onSave(next)
    setSaving(false)
    return ok
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = draft.name.trim().replace(/\s+/g, ' ')
    const exceptIndex = typeof editing === 'number' ? editing : undefined
    if (!name) return setError('Informe o nome do serviço.')
    if (hasService(name, exceptIndex)) return setError('Este serviço já está na lista.')

    const service = { name, description: draft.description.trim() }
    const next =
      typeof editing === 'number' ? services.map((item, index) => (index === editing ? service : item)) : [...services, service]
    if (await save(next)) setEditing(null)
  }

  async function confirmRemove() {
    if (removing === null) return
    const ok = await save(services.filter((_, index) => index !== removing))
    if (ok) setRemoving(null)
  }

  const editor = (
    <form className={styles.editor} noValidate onSubmit={handleSubmit}>
      <TextField
        id={`${idPrefix}-service-name`}
        label="Nome do serviço"
        value={draft.name}
        onChange={(event) => setDraft({ ...draft, name: event.target.value })}
        error={error}
        maxLength={LIMITS.name}
        placeholder="Ex.: Instalação de chuveiro"
        autoFocus
      />
      <TextAreaField
        id={`${idPrefix}-service-description`}
        label="Descrição"
        optional
        value={draft.description}
        onChange={(event) => setDraft({ ...draft, description: event.target.value })}
        maxLength={LIMITS.description}
        showCounter
        rows={2}
        placeholder="Detalhes que ajudam o cliente a entender o serviço."
      />
      <div className={styles.editorActions}>
        <Button variant="secondary" size="sm" onClick={() => setEditing(null)} disabled={saving}>
          Cancelar
        </Button>
        <Button type="submit" size="sm" icon="check" disabled={saving} aria-busy={saving}>
          {saving ? 'Salvando…' : 'Salvar serviço'}
        </Button>
      </div>
    </form>
  )

  return (
    <div className={styles.manager}>
      {services.length === 0 && editing === null ? (
        <StatusMessage
          icon="briefcase"
          title="Nenhum serviço cadastrado"
          description="Adicione os serviços que você oferece para aparecer nas buscas."
        />
      ) : (
        <ul className={styles.list}>
          {services.map((service, index) =>
            editing === index ? (
              <li key={service.name}>{editor}</li>
            ) : (
              <li key={service.name} className={styles.item}>
                <span className={styles.check}>
                  <Icon name="check" size={16} strokeWidth={2.4} />
                </span>
                <div className={styles.itemText}>
                  <p className={styles.name}>{service.name}</p>
                  {service.description ? (
                    <p className={styles.description}>{service.description}</p>
                  ) : (
                    <p className={styles.noDescription}>Sem descrição</p>
                  )}
                </div>
                <div className={styles.itemActions}>
                  <button type="button" className={styles.iconButton} onClick={() => startEditing(index)} disabled={editing !== null}>
                    <Icon name="pencil" size={16} />
                    <span className="visually-hidden">Editar {service.name}</span>
                  </button>
                  <button
                    type="button"
                    className={[styles.iconButton, styles.danger].join(' ')}
                    onClick={() => setRemoving(index)}
                    disabled={editing !== null || services.length <= 1}
                    title={services.length <= 1 ? 'Mantenha pelo menos um serviço' : undefined}
                  >
                    <Icon name="trash" size={16} />
                    <span className="visually-hidden">Remover {service.name}</span>
                  </button>
                </div>
              </li>
            ),
          )}
          {editing === 'new' && <li>{editor}</li>}
        </ul>
      )}

      {editing === null && (
        <div className={styles.footer}>
          <Button variant="secondary" icon="plus" onClick={() => startEditing('new')} disabled={isFull}>
            Adicionar serviço
          </Button>
          <span className={styles.count}>
            {services.length}/{maxServices} serviços
          </span>
        </div>
      )}

      {pendingSuggestions.length > 0 && editing === null && !isFull && (
        <div className={styles.suggestions}>
          <p className={styles.suggestionsTitle}>Sugestões para a sua categoria</p>
          <ul>
            {pendingSuggestions.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  className={styles.suggestion}
                  onClick={() => void save([...services, { name, description: '' }])}
                  disabled={saving}
                >
                  <Icon name="plus" size={14} strokeWidth={2.4} />
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ConfirmDialog
        open={removing !== null}
        title="Remover serviço?"
        description={
          removing !== null ? (
            <>
              O serviço <strong>{services[removing]?.name}</strong> deixará de aparecer no seu perfil.
            </>
          ) : null
        }
        confirmLabel="Remover"
        tone="danger"
        busy={saving}
        onConfirm={() => void confirmRemove()}
        onCancel={() => setRemoving(null)}
      />
    </div>
  )
}
