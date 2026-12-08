import { PASSWORD_RULES } from '../../utils/validators'
import { Icon } from '../Icon'
import styles from './PasswordChecklist.module.scss'

interface PasswordChecklistProps {
  id?: string
  password: string
  className?: string
}

/** Lista dos requisitos da senha, atualizada enquanto o usuário digita. */
export function PasswordChecklist({ id, password, className }: PasswordChecklistProps) {
  return (
    <ul id={id} className={[styles.list, className].filter(Boolean).join(' ')} aria-label="Requisitos da senha">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password)
        return (
          <li key={rule.id} className={[styles.rule, met && styles.met].filter(Boolean).join(' ')}>
            <Icon name={met ? 'check' : 'close'} size={14} strokeWidth={2.6} />
            {rule.label}
            <span className="visually-hidden">{met ? ' (atendido)' : ' (pendente)'}</span>
          </li>
        )
      })}
    </ul>
  )
}
