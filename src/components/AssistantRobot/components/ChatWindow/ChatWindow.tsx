import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from 'react'
import { useVisualViewport } from '../../../../hooks/useVisualViewport'
import type { AssistantAction, ChatMessage as ChatMessageData, QuickQuestion } from '../../../../interfaces/AssistantInterface'
import { Icon } from '../../../Icon'
import { ChatMessage } from '../ChatMessage'
import { QuickQuestions } from '../QuickQuestions'
import { RobotAvatar } from '../RobotAvatar'
import { TypingIndicator } from '../TypingIndicator'
import styles from './ChatWindow.module.scss'

interface ChatWindowProps {
  id: string
  title: string
  messages: ChatMessageData[]
  isTyping: boolean
  /** Posição calculada perto do robô (no celular, a janela ocupa a parte de baixo da tela). */
  placement: CSSProperties
  onSend: (text: string) => void
  onQuickQuestion: (question: QuickQuestion) => void
  onAction: (action: AssistantAction) => void
  onClose: () => void
}

const MAX_LENGTH = 500

/** Janela de conversa do assistente virtual. */
export function ChatWindow({
  id,
  title,
  messages,
  isTyping,
  placement,
  onSend,
  onQuickQuestion,
  onAction,
  onClose,
}: ChatWindowProps) {
  const [draft, setDraft] = useState('')
  const listRef = useRef<HTMLOListElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const viewport = useVisualViewport()
  const titleId = `${id}-title`
  const lastMessage = messages[messages.length - 1]

  // Abre com o cursor no campo (exceto em telas de toque, para não abrir o teclado de surpresa).
  useEffect(() => {
    if (!window.matchMedia('(pointer: coarse)').matches) inputRef.current?.focus()
  }, [])

  // Mantém a conversa rolada até a última mensagem.
  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' })
  }, [messages.length, isTyping])

  // O campo cresce com o texto (até um limite) e volta ao tamanho original ao enviar.
  useEffect(() => {
    const input = inputRef.current
    if (!input) return
    input.style.height = 'auto'
    input.style.height = `${Math.min(input.scrollHeight, 120)}px`
  }, [draft])

  function send() {
    if (!draft.trim() || isTyping) return
    onSend(draft)
    setDraft('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    send()
  }

  // Enter envia; Shift + Enter quebra a linha.
  function handleInputKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      send()
    }
  }

  function handleWindowKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose()
    }
  }

  const viewportVars = {
    '--assistant-viewport-height': `${viewport.height}px`,
    '--assistant-keyboard-inset': `${viewport.bottomInset}px`,
  } as CSSProperties

  return (
    <section
      id={id}
      className={styles.window}
      style={{ ...placement, ...viewportVars }}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      onKeyDown={handleWindowKeyDown}
    >
      <header className={styles.header}>
        <span className={styles.headerAvatar}>
          <RobotAvatar size={36} mood={isTyping ? 'thinking' : 'idle'} />
        </span>
        <div className={styles.headerText}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <p className={styles.status}>
            <span className={styles.statusDot} aria-hidden="true" />
            {isTyping ? 'Digitando…' : 'Online · responde na hora'}
          </p>
        </div>
        <button type="button" className={styles.minimize} onClick={onClose}>
          <Icon name="close" size={20} />
          <span className="visually-hidden">Minimizar assistente</span>
        </button>
      </header>

      <ol ref={listRef} className={styles.messages} role="log" aria-live="polite" aria-label="Conversa com o assistente">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} onAction={onAction} disabled={isTyping} />
        ))}
        {isTyping && <TypingIndicator />}
        {!isTyping && lastMessage?.suggestions && (
          <li className={styles.suggestions}>
            <QuickQuestions questions={lastMessage.suggestions} onSelect={onQuickQuestion} />
          </li>
        )}
      </ol>

      <form className={styles.composer} onSubmit={handleSubmit}>
        <label htmlFor={`${id}-input`} className="visually-hidden">
          Digite sua pergunta
        </label>
        <textarea
          ref={inputRef}
          id={`${id}-input`}
          className={styles.input}
          rows={1}
          value={draft}
          maxLength={MAX_LENGTH}
          placeholder="Digite sua pergunta…"
          enterKeyHint="send"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleInputKeyDown}
        />
        <button type="submit" className={styles.send} disabled={!draft.trim() || isTyping}>
          <Icon name="arrowRight" size={20} strokeWidth={2.4} />
          <span className="visually-hidden">Enviar pergunta</span>
        </button>
      </form>
    </section>
  )
}
