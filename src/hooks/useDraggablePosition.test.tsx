import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { useDraggablePosition } from './useDraggablePosition'

const STORAGE_KEY = 'teste-posicao'
const SIZE = 60
const MARGIN = 12

function DraggableButton({ onActivate = () => undefined }: { onActivate?: () => void }) {
  const { offset, isDragging, consumeDragClick, handlers } = useDraggablePosition({
    size: SIZE,
    storageKey: STORAGE_KEY,
    getDefaultOffset: () => ({ right: 24, bottom: 24 }),
  })
  return (
    <button
      type="button"
      data-right={offset.right}
      data-bottom={offset.bottom}
      data-dragging={isDragging}
      onClick={() => {
        if (!consumeDragClick()) onActivate()
      }}
      {...handlers}
    >
      Assistente
    </button>
  )
}

const position = () => {
  const button = screen.getByRole('button', { name: 'Assistente' })
  return { right: Number(button.dataset.right), bottom: Number(button.dataset.bottom) }
}
const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as unknown

describe('useDraggablePosition', () => {
  it('começa na posição padrão ou na posição salva (sempre dentro da tela)', () => {
    const { unmount } = render(<DraggableButton />)
    expect(position()).toEqual({ right: 24, bottom: 24 })
    unmount()

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ right: 5000, bottom: 100 }))
    render(<DraggableButton />)
    expect(position()).toEqual({ right: window.innerWidth - SIZE - MARGIN, bottom: 100 })
  })

  it('ignora posições salvas inválidas', () => {
    localStorage.setItem(STORAGE_KEY, '{"right":"x"}')
    render(<DraggableButton />)
    expect(position()).toEqual({ right: 24, bottom: 24 })
  })

  it('move com as setas do teclado, respeitando a margem, e lembra a posição', async () => {
    const user = userEvent.setup({ delay: null })
    render(<DraggableButton />)
    screen.getByRole('button', { name: 'Assistente' }).focus()

    await user.keyboard('{ArrowLeft}{ArrowUp}')
    expect(position()).toEqual({ right: 48, bottom: 48 })
    expect(stored()).toEqual({ right: 48, bottom: 48 })

    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowDown}{ArrowDown}')
    expect(position()).toEqual({ right: MARGIN, bottom: MARGIN })
  })

  it('arrasta com o ponteiro sem disparar o clique ao soltar', () => {
    const onActivate = vi.fn()
    render(<DraggableButton onActivate={onActivate} />)
    const button = screen.getByRole('button', { name: 'Assistente' })

    fireEvent.pointerDown(button, { pointerId: 1, button: 0, clientX: 500, clientY: 500 })
    fireEvent.pointerMove(button, { pointerId: 1, clientX: 400, clientY: 300 })
    expect(button).toHaveAttribute('data-dragging', 'true')
    fireEvent.pointerUp(button, { pointerId: 1, clientX: 400, clientY: 300 })
    fireEvent.click(button)

    expect(position()).toEqual({ right: 124, bottom: 224 })
    expect(stored()).toEqual({ right: 124, bottom: 224 })
    expect(button).toHaveAttribute('data-dragging', 'false')
    expect(onActivate).not.toHaveBeenCalled()

    // Um movimento mínimo continua sendo um clique.
    fireEvent.pointerDown(button, { pointerId: 2, button: 0, clientX: 100, clientY: 100 })
    fireEvent.pointerMove(button, { pointerId: 2, clientX: 102, clientY: 101 })
    fireEvent.pointerUp(button, { pointerId: 2, clientX: 102, clientY: 101 })
    fireEvent.click(button)
    expect(onActivate).toHaveBeenCalledTimes(1)
    expect(position()).toEqual({ right: 124, bottom: 224 })
  })
})
