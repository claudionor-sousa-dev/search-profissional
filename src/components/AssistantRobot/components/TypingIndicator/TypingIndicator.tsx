import { RobotAvatar } from '../RobotAvatar'
import styles from './TypingIndicator.module.scss'

/** Três pontinhos animados enquanto o robô "digita" a resposta. */
export function TypingIndicator() {
  return (
    <li className={styles.typing}>
      <RobotAvatar size={28} mood="thinking" />
      <span className={styles.dots}>
        <span />
        <span />
        <span />
        <span className="visually-hidden">O assistente está respondendo…</span>
      </span>
    </li>
  )
}
