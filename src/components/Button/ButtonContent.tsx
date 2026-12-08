import { Icon } from '../Icon'
import type { ButtonBaseProps } from './buttonClassName'

export function ButtonContent({ icon, iconPosition = 'start', size, children }: ButtonBaseProps) {
  const iconSize = size === 'lg' ? 20 : 18
  return (
    <>
      {icon && iconPosition === 'start' && <Icon name={icon} size={iconSize} />}
      <span>{children}</span>
      {icon && iconPosition === 'end' && <Icon name={icon} size={iconSize} />}
    </>
  )
}
