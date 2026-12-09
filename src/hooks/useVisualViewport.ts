import { useEffect, useState } from 'react'

export interface VisualViewportSize {
  /** Altura realmente visível (sem o teclado virtual). */
  height: number
  /** Quanto o teclado (ou a barra do navegador) cobre na parte de baixo. */
  bottomInset: number
}

function measure(): VisualViewportSize {
  const viewport = window.visualViewport
  if (!viewport) return { height: window.innerHeight, bottomInset: 0 }
  return {
    height: viewport.height,
    bottomInset: Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop),
  }
}

/** Área visível da tela, acompanhando a abertura do teclado no celular. */
export function useVisualViewport(enabled = true): VisualViewportSize {
  const [size, setSize] = useState(measure)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!enabled || !viewport) return
    const update = () => setSize(measure())
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [enabled])

  return size
}
