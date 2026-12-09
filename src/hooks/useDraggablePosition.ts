import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

/** Distância do elemento até as bordas direita e inferior da janela (mantém o canto como referência). */
export interface ScreenOffset {
  right: number
  bottom: number
}

interface UseDraggablePositionOptions {
  /** Tamanho do elemento arrastado, em pixels. */
  size: number
  /** Posição inicial (calculada na hora, para considerar o tamanho da tela). */
  getDefaultOffset: () => ScreenOffset
  /** Chave para lembrar a posição entre visitas. */
  storageKey: string
  /** Espaço mínimo até as bordas da janela. */
  margin?: number
}

// Movimento mínimo para considerar arraste (abaixo disso é um clique).
const DRAG_THRESHOLD = 6
const KEYBOARD_STEP = 24

function readStoredOffset(key: string): ScreenOffset | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (
      typeof value === 'object' &&
      value !== null &&
      typeof (value as ScreenOffset).right === 'number' &&
      typeof (value as ScreenOffset).bottom === 'number'
    ) {
      return value as ScreenOffset
    }
  } catch {
    // Valor inválido ou armazenamento indisponível: usa a posição padrão.
  }
  return null
}

/**
 * Posição de um elemento flutuante que pode ser arrastado com mouse, toque ou
 * setas do teclado, sempre dentro dos limites visíveis da janela.
 */
export function useDraggablePosition({ size, getDefaultOffset, storageKey, margin = 12 }: UseDraggablePositionOptions) {
  const clamp = useCallback(
    (offset: ScreenOffset): ScreenOffset => ({
      right: Math.min(Math.max(offset.right, margin), Math.max(margin, window.innerWidth - size - margin)),
      bottom: Math.min(Math.max(offset.bottom, margin), Math.max(margin, window.innerHeight - size - margin)),
    }),
    [margin, size],
  )

  const [offset, setOffset] = useState<ScreenOffset>(() => clamp(readStoredOffset(storageKey) ?? getDefaultOffset()))
  const [isDragging, setIsDragging] = useState(false)
  const drag = useRef<{ pointerId: number; startX: number; startY: number; origin: ScreenOffset; moved: boolean } | null>(null)
  const suppressClick = useRef(false)

  const save = useCallback(
    (value: ScreenOffset) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(value))
      } catch {
        // Sem armazenamento: a posição vale só nesta visita.
      }
    },
    [storageKey],
  )

  // Ao redimensionar (ou girar o celular), mantém o elemento dentro da tela.
  useEffect(() => {
    const handleResize = () => setOffset((current) => clamp(current))
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [clamp])

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return
      drag.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, origin: offset, moved: false }
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    [offset],
  )

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const current = drag.current
      if (!current || current.pointerId !== event.pointerId) return
      const dx = event.clientX - current.startX
      const dy = event.clientY - current.startY
      if (!current.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
      if (!current.moved) {
        current.moved = true
        setIsDragging(true)
      }
      // Arrastar para a direita/baixo diminui a distância até as bordas direita/inferior.
      setOffset(clamp({ right: current.origin.right - dx, bottom: current.origin.bottom - dy }))
    },
    [clamp],
  )

  const endDrag = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const current = drag.current
      if (!current || current.pointerId !== event.pointerId) return
      drag.current = null
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
      if (current.moved) {
        // O "click" disparado ao soltar não deve abrir o chat.
        suppressClick.current = true
        setIsDragging(false)
        setOffset((value) => {
          save(value)
          return value
        })
      }
    },
    [save],
  )

  /** Setas do teclado movem o elemento (acessibilidade para quem não usa mouse). */
  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [KEYBOARD_STEP, 0],
        ArrowRight: [-KEYBOARD_STEP, 0],
        ArrowUp: [0, KEYBOARD_STEP],
        ArrowDown: [0, -KEYBOARD_STEP],
      }
      const move = moves[event.key]
      if (!move) return
      event.preventDefault()
      setOffset((current) => {
        const next = clamp({ right: current.right + move[0], bottom: current.bottom + move[1] })
        save(next)
        return next
      })
    },
    [clamp, save],
  )

  /** Indica se o último "click" foi o fim de um arraste (e consome o aviso). */
  const consumeDragClick = useCallback(() => {
    const value = suppressClick.current
    suppressClick.current = false
    return value
  }, [])

  return {
    offset,
    isDragging,
    consumeDragClick,
    handlers: { onPointerDown, onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag, onKeyDown },
  }
}
