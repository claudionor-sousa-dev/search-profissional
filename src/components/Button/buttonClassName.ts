import type { ReactNode } from 'react'
import type { IconName } from '../Icon'
import styles from './Button.module.scss'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'whatsapp' | 'light' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

/** Propriedades visuais compartilhadas por Button, ButtonLink e ButtonAnchor. */
export interface ButtonBaseProps {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: IconName
  iconPosition?: 'start' | 'end'
  fullWidth?: boolean
  children: ReactNode
}

export function getButtonClassName(
  { variant = 'primary', size = 'md', fullWidth }: ButtonBaseProps,
  extra?: string,
): string {
  return [styles.button, styles[variant], styles[size], fullWidth && styles.fullWidth, extra]
    .filter(Boolean)
    .join(' ')
}
