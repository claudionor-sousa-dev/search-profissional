import { useId } from 'react'
import styles from './RobotAvatar.module.scss'

interface RobotAvatarProps {
  size?: number
  /** "thinking": antena pisca mais rápido enquanto o robô responde. */
  mood?: 'idle' | 'thinking'
  className?: string
}

/** Personagem do assistente virtual, desenhado em SVG (cores da marca). */
export function RobotAvatar({ size = 48, mood = 'idle', className }: RobotAvatarProps) {
  const id = useId()
  const headGradient = `${id}-head`
  const visorGradient = `${id}-visor`

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={[styles.robot, mood === 'thinking' && styles.thinking, className].filter(Boolean).join(' ')}
    >
      <defs>
        <linearGradient id={headGradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff8a52" />
          <stop offset="100%" stopColor="#d9531a" />
        </linearGradient>
        <linearGradient id={visorGradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b2b42" />
          <stop offset="100%" stopColor="#0f1c2e" />
        </linearGradient>
      </defs>

      {/* Antena */}
      <line x1="32" y1="13" x2="32" y2="6.5" stroke="#0f1c2e" strokeWidth="2.4" strokeLinecap="round" />
      <circle className={styles.antenna} cx="32" cy="5.5" r="3.4" fill="#ffd166" />

      {/* Orelhas */}
      <rect x="5" y="27" width="6" height="12" rx="3" fill="#0f1c2e" />
      <rect x="53" y="27" width="6" height="12" rx="3" fill="#0f1c2e" />

      {/* Cabeça */}
      <rect x="9" y="12" width="46" height="40" rx="17" fill={`url(#${headGradient})`} />
      <ellipse cx="22" cy="17.5" rx="7" ry="2.6" fill="#fff" opacity="0.35" />

      {/* Visor (rosto) */}
      <rect x="15" y="21" width="34" height="23" rx="11.5" fill={`url(#${visorGradient})`} />
      <g className={styles.eyes}>
        <ellipse cx="25" cy="31" rx="3.4" ry="4" fill="#7ee3ff" />
        <ellipse cx="39" cy="31" rx="3.4" ry="4" fill="#7ee3ff" />
        <circle cx="26.2" cy="29.6" r="1.1" fill="#fff" />
        <circle cx="40.2" cy="29.6" r="1.1" fill="#fff" />
      </g>
      <circle cx="20.5" cy="37.5" r="2" fill="#ff8a52" opacity="0.55" />
      <circle cx="43.5" cy="37.5" r="2" fill="#ff8a52" opacity="0.55" />
      <path d="M28 37.5q4 3.4 8 0" fill="none" stroke="#7ee3ff" strokeWidth="2" strokeLinecap="round" />

      {/* Corpo */}
      <rect x="22" y="52" width="20" height="8" rx="4" fill="#0f1c2e" />
      <circle cx="32" cy="56" r="1.6" fill="#ffd166" />
    </svg>
  )
}
