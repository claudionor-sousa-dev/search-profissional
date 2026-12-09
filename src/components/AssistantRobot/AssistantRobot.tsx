import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLocation } from 'react-router-dom'
import { ROUTES } from '../../config/app'
import { useAssistant } from '../../hooks/useAssistant'
import { useDraggablePosition, type ScreenOffset } from '../../hooks/useDraggablePosition'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { ASSISTANT_NAME } from '../../services/assistant/assistantService'
import { ChatWindow } from './components/ChatWindow'
import { RobotAvatar } from './components/RobotAvatar'
import styles from './AssistantRobot.module.scss'

const ROBOT_SIZE = 64
const WINDOW_WIDTH = 380
const WINDOW_GAP = 12
const SCREEN_MARGIN = 12
const MIN_WINDOW_HEIGHT = 340
const CHAT_ID = 'assistente-virtual'
const POSITION_KEY = 'achei-assistant-position'
const GREETED_KEY = 'achei-assistant-greeted'
const MOBILE_QUERY = '(max-width: 599.98px)'

// Áreas logadas têm navegação própria: o assistente aparece só no site público.
const HIDDEN_PREFIXES = [ROUTES.panel.root, ROUTES.admin.root]

/** Canto inferior direito; em telas menores, acima da barra fixa de contato do perfil. */
function getDefaultOffset(): ScreenOffset {
  return { right: 16, bottom: window.innerWidth < 900 ? 92 : 24 }
}

/** Posiciona a janela do chat perto do robô, sem ultrapassar os limites da tela. */
function getWindowPlacement({ right, bottom }: ScreenOffset): CSSProperties {
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const width = Math.min(WINDOW_WIDTH, viewportWidth - SCREEN_MARGIN * 2)
  const robotLeft = viewportWidth - right - ROBOT_SIZE
  const robotTop = viewportHeight - bottom - ROBOT_SIZE
  const maxLeft = viewportWidth - width - SCREEN_MARGIN
  const clampX = (value: number) => Math.min(Math.max(value, SCREEN_MARGIN), Math.max(SCREEN_MARGIN, maxLeft))

  const horizontal: CSSProperties =
    robotLeft + ROBOT_SIZE / 2 >= viewportWidth / 2 ? { right: clampX(right) } : { left: clampX(robotLeft) }

  const spaceAbove = robotTop - WINDOW_GAP - SCREEN_MARGIN
  const spaceBelow = viewportHeight - (robotTop + ROBOT_SIZE) - WINDOW_GAP - SCREEN_MARGIN
  if (Math.max(spaceAbove, spaceBelow) < MIN_WINDOW_HEIGHT) {
    // Tela baixa: usa toda a altura disponível.
    return { ...horizontal, top: SCREEN_MARGIN, '--assistant-max-height': `${viewportHeight - SCREEN_MARGIN * 2}px` } as CSSProperties
  }
  const vertical =
    spaceAbove >= spaceBelow
      ? { bottom: bottom + ROBOT_SIZE + WINDOW_GAP, '--assistant-max-height': `${spaceAbove}px` }
      : { top: robotTop + ROBOT_SIZE + WINDOW_GAP, '--assistant-max-height': `${spaceBelow}px` }
  return { ...horizontal, ...vertical } as CSSProperties
}

function AssistantWidget() {
  const isMobile = useMediaQuery(MOBILE_QUERY)
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [autoGreeting, setAutoGreeting] = useState(false)
  const robotRef = useRef<HTMLButtonElement>(null)

  const { offset, isDragging, consumeDragClick, handlers } = useDraggablePosition({
    size: ROBOT_SIZE,
    getDefaultOffset,
    storageKey: POSITION_KEY,
    margin: SCREEN_MARGIN,
  })

  const close = useCallback(() => {
    setOpen(false)
    // Devolve o foco ao robô depois que ele reaparece (no celular fica oculto com o chat aberto).
    window.requestAnimationFrame(() => robotRef.current?.focus())
  }, [])

  // Ao chegar ao destino, minimiza para não cobrir a página (a conversa continua guardada).
  const handleNavigate = useCallback(() => setOpen(false), [])

  const assistant = useAssistant({ active: open, onNavigate: handleNavigate })

  // Na primeira visita da sessão, o robô cumprimenta sozinho por alguns segundos.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(GREETED_KEY)) return
      sessionStorage.setItem(GREETED_KEY, '1')
    } catch {
      return
    }
    const show = window.setTimeout(() => setAutoGreeting(true), 2500)
    const hide = window.setTimeout(() => setAutoGreeting(false), 8000)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [])

  function handleRobotClick() {
    if (consumeDragClick()) return
    setAutoGreeting(false)
    setOpen((value) => !value)
  }

  const robotOnRight = window.innerWidth - offset.right - ROBOT_SIZE / 2 >= window.innerWidth / 2
  const showGreeting = (hovered || autoGreeting) && !open && !isDragging
  const hideRobot = open && isMobile

  return (
    <>
      <div
        className={[styles.launcher, hideRobot && styles.hidden].filter(Boolean).join(' ')}
        style={{ right: offset.right, bottom: offset.bottom }}
      >
        {showGreeting && (
          <p className={[styles.greeting, robotOnRight ? styles.greetingLeft : styles.greetingRight].join(' ')} aria-hidden="true">
            Olá! Posso ajudar você?
          </p>
        )}
        <button
          ref={robotRef}
          type="button"
          className={[styles.robot, isDragging && styles.dragging, open && styles.active].filter(Boolean).join(' ')}
          aria-expanded={open}
          aria-controls={open ? CHAT_ID : undefined}
          aria-describedby="assistente-dica"
          onClick={handleRobotClick}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          {...handlers}
        >
          <span className={styles.float}>
            <RobotAvatar size={52} mood={assistant.isTyping ? 'thinking' : 'idle'} />
          </span>
          <span className="visually-hidden">{open ? 'Minimizar o assistente virtual' : 'Abrir o assistente virtual'}</span>
        </button>
        <span id="assistente-dica" className="visually-hidden">
          Olá! Posso ajudar você? Arraste ou use as setas do teclado para mudar o robô de lugar.
        </span>
      </div>

      {open && (
        <ChatWindow
          id={CHAT_ID}
          title={ASSISTANT_NAME}
          messages={assistant.messages}
          isTyping={assistant.isTyping}
          placement={isMobile ? {} : getWindowPlacement(offset)}
          onSend={(text) => assistant.ask(text)}
          onQuickQuestion={assistant.askQuickQuestion}
          onAction={assistant.runAction}
          onClose={close}
        />
      )}
    </>
  )
}

/** Assistente virtual flutuante: um robô arrastável que abre um chat de ajuda. */
export function AssistantRobot() {
  const { pathname } = useLocation()
  if (HIDDEN_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) return null
  return <AssistantWidget />
}
