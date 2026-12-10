import { useFavorites } from '../../hooks/useFavorites'
import { Icon } from '../Icon'
import styles from './FavoriteButton.module.scss'

interface FavoriteButtonProps {
  professionalId: string
  /** Entra no nome acessível ("Salvar Fulano nos favoritos"). */
  professionalName: string
  /** Mostra "Salvar"/"Salvo" ao lado do ícone (perfil). Sem ele, só o ícone (card). */
  showLabel?: boolean
  className?: string
}

/** Botão de alternância para salvar o profissional nos favoritos do visitante. */
export function FavoriteButton({ professionalId, professionalName, showLabel = false, className }: FavoriteButtonProps) {
  const { isFavorite, toggle } = useFavorites()
  const saved = isFavorite(professionalId)

  return (
    <button
      type="button"
      className={[styles.button, showLabel ? styles.labeled : styles.iconOnly, saved ? styles.saved : '', className]
        .filter(Boolean)
        .join(' ')}
      // Nome fixo + aria-pressed: o leitor de tela anuncia "pressionado" quando está salvo.
      aria-label={`Salvar ${professionalName} nos favoritos`}
      aria-pressed={saved}
      title={saved ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
      onClick={() => toggle(professionalId)}
    >
      <Icon name="heart" size={showLabel ? 18 : 20} fill={saved ? 'currentColor' : 'none'} />
      {showLabel && <span aria-hidden="true">{saved ? 'Salvo' : 'Salvar'}</span>}
    </button>
  )
}
