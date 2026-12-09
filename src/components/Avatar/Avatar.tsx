import { getInitials } from '../../utils/text'
import styles from './Avatar.module.scss'

interface AvatarProps {
  name: string
  photoUrl?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** Empresas usam formato quadrado (logotipo); autônomos, circular (foto). */
  shape?: 'circle' | 'square'
}

const PALETTES = [
  ['#fdeee5', '#a8370b'],
  ['#e6eefb', '#1d4185'],
  ['#e5f4ec', '#0d6837'],
  ['#f3ebfa', '#5b2a86'],
  ['#fdf4dc', '#7a5300'],
  ['#e3f2f5', '#0d5966'],
] as const

function paletteFor(name: string) {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return PALETTES[hash % PALETTES.length]
}

export function Avatar({ name, photoUrl, size = 'md', shape = 'circle' }: AvatarProps) {
  const className = [styles.avatar, styles[size], styles[shape]].join(' ')

  if (photoUrl) {
    return <img className={className} src={photoUrl} alt={`Foto de ${name}`} loading="lazy" />
  }

  const [background, color] = paletteFor(name)
  return (
    <span className={className} style={{ background, color }} role="img" aria-label={name}>
      {getInitials(name)}
    </span>
  )
}
