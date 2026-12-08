import { Link, type LinkProps } from 'react-router-dom'
import { ButtonContent } from './ButtonContent'
import { getButtonClassName, type ButtonBaseProps } from './buttonClassName'

type ButtonLinkProps = ButtonBaseProps & Omit<LinkProps, 'children'>

/** Botão com navegação interna (React Router). */
export function ButtonLink({ variant, size, icon, iconPosition, fullWidth, children, className, ...rest }: ButtonLinkProps) {
  const common = { variant, size, icon, iconPosition, fullWidth, children }
  return (
    <Link className={getButtonClassName(common, typeof className === 'string' ? className : undefined)} {...rest}>
      <ButtonContent {...common} />
    </Link>
  )
}
