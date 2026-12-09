import { lazy, type ComponentType } from 'react'

/**
 * Carrega uma página sob demanda (arquivo separado no build), a partir de uma
 * exportação nomeada, que é o padrão do projeto (`React.lazy` espera `default`).
 */
export function lazyPage<M extends Record<string, unknown>, K extends keyof M>(load: () => Promise<M>, name: K) {
  return lazy(async () => ({ default: (await load())[name] as ComponentType }))
}
