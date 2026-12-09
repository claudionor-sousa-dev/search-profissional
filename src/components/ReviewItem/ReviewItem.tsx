import type { ReactNode } from 'react'
import type { Review } from '../../interfaces/ReviewInterface'
import { formatDate } from '../../utils/date'
import { Avatar } from '../Avatar'
import { Icon } from '../Icon'
import { StarRating } from '../StarRating'
import styles from './ReviewItem.module.scss'

interface ReviewItemProps {
  review: Review
  /** Nome exibido na resposta ("Resposta de …"). */
  providerName: string
  /** Ações extras abaixo do comentário (ex.: responder, no painel do prestador). */
  children?: ReactNode
}

/** Uma avaliação: autor, nota, comentário e a resposta do prestador, se houver. */
export function ReviewItem({ review, providerName, children }: ReviewItemProps) {
  return (
    <article className={styles.item} aria-label={`Avaliação de ${review.authorName}`}>
      <header className={styles.header}>
        <Avatar name={review.authorName} size="sm" />
        <div className={styles.author}>
          <p className={styles.name}>{review.authorName}</p>
          <p className={styles.date}>
            <time dateTime={review.createdAt}>{formatDate(review.createdAt)}</time>
          </p>
        </div>
        <StarRating value={review.rating} />
      </header>

      {review.serviceName && (
        <p className={styles.service}>
          <Icon name="briefcase" size={14} />
          {review.serviceName}
        </p>
      )}
      <p className={styles.comment}>{review.comment}</p>

      {review.reply && (
        <div className={styles.reply}>
          <p className={styles.replyTitle}>
            <Icon name="chat" size={16} />
            Resposta de {providerName}
            <time dateTime={review.reply.createdAt} className={styles.replyDate}>
              {formatDate(review.reply.createdAt)}
            </time>
          </p>
          <p className={styles.replyText}>{review.reply.text}</p>
        </div>
      )}

      {children}
    </article>
  )
}
