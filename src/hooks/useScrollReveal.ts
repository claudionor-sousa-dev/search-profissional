import { useEffect, useRef, useState } from 'react'

export interface ScrollRevealOptions {
  /** Anima apenas na primeira vez que o elemento aparece (padrão: true). */
  once?: boolean
  /** Fração do elemento que precisa estar visível para disparar (0 a 1). */
  threshold?: number
  /** Margem da área de observação; o valor negativo embaixo adia levemente o disparo. */
  rootMargin?: string
}

/**
 * Só anima se o navegador suportar IntersectionObserver.
 * Com `prefers-reduced-motion` ativo o efeito continua, mas o CSS
 * (ScrollReveal.module.scss) troca o fade + subida por um fade simples.
 */
function canAnimate(): boolean {
  return typeof window !== 'undefined' && 'IntersectionObserver' in window
}

/**
 * Indica quando um elemento entra na área visível da tela.
 * Associe o `ref` retornado ao elemento e use `isVisible` para aplicar a animação.
 */
export function useScrollReveal<T extends Element>({
  once = true,
  threshold = 0.1,
  rootMargin = '0px 0px -8% 0px',
}: ScrollRevealOptions = {}) {
  const ref = useRef<T>(null)
  // Sem suporte ao IntersectionObserver, o elemento já começa visível.
  const [isVisible, setIsVisible] = useState(() => !canAnimate())

  useEffect(() => {
    const element = ref.current
    if (!element || !canAnimate()) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Elementos que já ficaram acima da tela (ex.: rolagem restaurada) também são revelados.
        const isAboveViewport = entry.boundingClientRect.bottom < 0
        if (entry.isIntersecting || isAboveViewport) {
          setIsVisible(true)
          if (once) observer.disconnect()
        } else if (!once) {
          setIsVisible(false)
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [once, threshold, rootMargin])

  return { ref, isVisible }
}
