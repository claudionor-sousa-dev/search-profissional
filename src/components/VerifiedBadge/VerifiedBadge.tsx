import { StatusBadge } from '../StatusBadge'

/**
 * Selo público de perfil verificado: a plataforma conferiu os dados cadastrais
 * (nome e CPF/CNPJ), não a qualidade do serviço. Só recebe um booleano do perfil público.
 */
export function VerifiedBadge() {
  return (
    <StatusBadge tone="success" icon="shield">
      Perfil verificado
    </StatusBadge>
  )
}
