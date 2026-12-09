import { useState, type FormEvent } from 'react'
import { Button } from '../../../../../components/Button'
import { TextAreaField } from '../../../../../components/TextAreaField'
import { showToast } from '../../../../../hooks/useToast'
import type { Review } from '../../../../../interfaces/ReviewInterface'
import { getErrorMessage } from '../../../../../services/errors'
import { replyToReview } from '../../../../../services/reviewService'
import { REVIEW_REPLY_LIMITS } from '../../../../../utils/reviews'
import styles from './ReviewReplyForm.module.scss'

interface ReviewReplyFormProps {
  review: Review
  onSaved: (review: Review) => void
}

/** Botão para responder (ou editar a resposta) e o formulário da resposta pública. */
export function ReviewReplyForm({ review, onSaved }: ReviewReplyFormProps) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const fieldId = `reply-${review.id}`

  function open() {
    setText(review.reply?.text ?? '')
    setError('')
    setEditing(true)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (text.trim().length < REVIEW_REPLY_LIMITS.min) {
      setError(`Escreva pelo menos ${REVIEW_REPLY_LIMITS.min} caracteres.`)
      document.getElementById(fieldId)?.focus()
      return
    }
    setSaving(true)
    try {
      onSaved(await replyToReview(review.id, text))
      showToast(review.reply ? 'Resposta atualizada.' : 'Resposta publicada.')
      setEditing(false)
    } catch (caught) {
      setError(getErrorMessage(caught))
    } finally {
      setSaving(false)
    }
  }

  if (!editing) {
    return (
      <div className={styles.actions}>
        <Button variant="secondary" size="sm" icon={review.reply ? 'pencil' : 'chat'} onClick={open}>
          {review.reply ? 'Editar resposta' : 'Responder'}
          <span className="visually-hidden"> à avaliação de {review.authorName}</span>
        </Button>
      </div>
    )
  }

  return (
    <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
      <TextAreaField
        id={fieldId}
        label="Sua resposta"
        hint="A resposta fica visível no seu perfil público, abaixo do comentário."
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={REVIEW_REPLY_LIMITS.max}
        showCounter
        rows={3}
        error={error}
        autoFocus
      />
      <div className={styles.actions}>
        <Button variant="ghost" size="sm" onClick={() => setEditing(false)} disabled={saving}>
          Cancelar
        </Button>
        <Button type="submit" size="sm" icon="check" disabled={saving} aria-busy={saving}>
          {saving ? 'Publicando…' : 'Publicar resposta'}
        </Button>
      </div>
    </form>
  )
}
