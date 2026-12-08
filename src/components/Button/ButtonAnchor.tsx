import type { AnchorHTMLAttributes } from 'react'
import { ButtonContent } from './ButtonContent'
import { getButtonClassName, type ButtonBaseProps } from './buttonClassName'

type ButtonAnchorProps = ButtonBaseProps & AnchorHTMLAttributes<HTMLAnchorElement>

/** Botão para links externos (abre em nova aba). */
export function ButtonAnchor({ variant, size, icon, iconPosition, fullWidth, children, className, ...rest }: ButtonAnchorProps) {
  const common = { variant, size, icon, iconPosition, fullWidth, children }
  return (
    <a className={getButtonClassName(common, className)} target="_blank" rel="noopener noreferrer" {...rest}>
      <ButtonContent {...common} />
    </a>
  )
}
