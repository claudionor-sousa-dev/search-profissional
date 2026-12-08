import type { ButtonHTMLAttributes } from 'react'
import { ButtonContent } from './ButtonContent'
import { getButtonClassName, type ButtonBaseProps } from './buttonClassName'

type ButtonProps = ButtonBaseProps & ButtonHTMLAttributes<HTMLButtonElement>

export function Button({ variant, size, icon, iconPosition, fullWidth, children, className, type = 'button', ...rest }: ButtonProps) {
  const common = { variant, size, icon, iconPosition, fullWidth, children }
  return (
    <button type={type} className={getButtonClassName(common, className)} {...rest}>
      <ButtonContent {...common} />
    </button>
  )
}
