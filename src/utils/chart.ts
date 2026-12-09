/**
 * Linhas de grade de um eixo de contagens: divisões "redondas" (1, 2 ou 5 × 10ⁿ),
 * nunca menores que 1, do zero até o primeiro valor que cobre o máximo.
 */
export function getNiceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0, 1]
  const rawStep = max / count
  const magnitude = 10 ** Math.floor(Math.log10(rawStep))
  const step = Math.max(1, ([1, 2, 5, 10].find((factor) => factor * magnitude >= rawStep) ?? 10) * magnitude)
  const ticks: number[] = []
  for (let value = 0; value < max + step; value += step) ticks.push(Math.round(value * 100) / 100)
  return ticks
}
