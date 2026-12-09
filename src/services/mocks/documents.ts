/** Geração de CPF/CNPJ válidos (somente para os dados fictícios de demonstração). */

function checkDigit(digits: number[], weights: number[]): number {
  const sum = digits.reduce((total, digit, index) => total + digit * weights[index], 0)
  const rest = sum % 11
  return rest < 2 ? 0 : 11 - rest
}

/** CPF válido a partir de um número-base (determinístico). */
export function generateCpf(seed: number): string {
  const base = String(100000000 + seed * 7919).slice(0, 9).split('').map(Number)
  const d1 = checkDigit(base, [10, 9, 8, 7, 6, 5, 4, 3, 2])
  const d2 = checkDigit([...base, d1], [11, 10, 9, 8, 7, 6, 5, 4, 3, 2])
  const digits = [...base, d1, d2].join('')
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
}

/** CNPJ numérico válido a partir de um número-base (determinístico). */
export function generateCnpj(seed: number): string {
  const base = `${String(10000000 + seed * 104729).slice(0, 8)}0001`.split('').map(Number)
  const d1 = checkDigit(base, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
  const d2 = checkDigit([...base, d1], [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
  const digits = [...base, d1, d2].join('')
  return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
}
