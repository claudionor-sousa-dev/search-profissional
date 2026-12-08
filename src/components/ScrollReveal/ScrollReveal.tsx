import { createElement, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'
import { useScrollReveal, type ScrollRevealOptions } from '../../hooks/useScrollReveal'
import styles from './ScrollReveal.module.scss'

type RevealTag = 'div' | 'section' | 'li' | 'article'

interface ScrollRevealProps extends HTMLAttributes<HTMLElement>, ScrollRevealOptions {
  /** Elemento renderizado. Use `li` dentro de listas para não alterar o layout. */
  as?: RevealTag
  /** Atraso da animação em milissegundos (para efeitos sequenciais). */
  delay?: number
  children: ReactNode
}

/** Faz o conteúdo surgir com fade + leve subida quando entra na tela. */
export function ScrollReveal({
  as = 'div',
  delay = 0,
  once,
  threshold,
  rootMargin,
  className,
  style,
  children,
  ...rest
}: ScrollRevealProps) {
  const { ref, isVisible } = useScrollReveal<HTMLElement>({ once, threshold, rootMargin })

  return createElement(
    as,
    {
      ...rest,
      ref,
      className: [styles.reveal, isVisible && styles.visible, className].filter(Boolean).join(' '),
      style: delay ? ({ ...style, '--reveal-delay': `${delay}ms` } as CSSProperties) : style,
    },
    children,
  )
}
