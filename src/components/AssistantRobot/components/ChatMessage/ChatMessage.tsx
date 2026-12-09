import type { AssistantAction, ChatMessage as ChatMessageData } from '../../../../interfaces/AssistantInterface'
import { Icon } from '../../../Icon'
import { RobotAvatar } from '../RobotAvatar'
import styles from './ChatMessage.module.scss'

interface ChatMessageProps {
  message: ChatMessageData
  onAction: (action: AssistantAction) => void
  /** Desativa os botões de ação (ex.: enquanto o robô responde). */
  disabled?: boolean
}

/** Balão de mensagem do visitante ou do robô, com botões de ação quando houver. */
export function ChatMessage({ message, onAction, disabled = false }: ChatMessageProps) {
  const fromAssistant = message.author === 'assistant'

  return (
    <li className={[styles.message, fromAssistant ? styles.assistant : styles.user].join(' ')}>
      {fromAssistant && (
        <span className={styles.avatar}>
          <RobotAvatar size={28} />
        </span>
      )}
      <div className={styles.content}>
        <p className={styles.bubble}>
          <span className="visually-hidden">{fromAssistant ? 'Assistente: ' : 'Você: '}</span>
          {message.text}
        </p>
        {message.actions && message.actions.length > 0 && (
          <div className={styles.actions}>
            {message.actions.map((action) => (
              <button
                key={`${action.to}-${action.label}`}
                type="button"
                className={styles.action}
                onClick={() => onAction(action)}
                disabled={disabled}
              >
                {action.icon && <Icon name={action.icon} size={16} />}
                {action.label}
                <Icon name="arrowRight" size={15} className={styles.arrow} />
              </button>
            ))}
          </div>
        )}
      </div>
    </li>
  )
}
