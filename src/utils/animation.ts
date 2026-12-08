/**
 * Atraso progressivo (stagger) para itens de uma mesma lista ou grid.
 * O ciclo reinicia a cada `groupSize` itens, para que linhas mais abaixo
 * não acumulem atrasos longos — use o número de colunas do grid.
 */
export function getStaggerDelay(index: number, groupSize = 3, step = 90): number {
  return (index % groupSize) * step
}
