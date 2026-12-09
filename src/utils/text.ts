/** Remove acentos, espaços extras e converte para minúsculas, para comparações tolerantes. */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
}

export function getInitials(name: string): string {
  const words = name.split(' ').filter((word) => word.length > 2 || /^[A-Z]/.test(word))
  const first = words[0]?.[0] ?? ''
  const last = words.length > 1 ? words[words.length - 1][0] : ''
  return (first + last).toUpperCase()
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

/** Converte um texto em slug para URLs ("Zé Elétrica" → "ze-eletrica"). */
export function slugify(value: string): string {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Primeiro nome, para saudações. */
export function getFirstName(name: string): string {
  return name.trim().split(' ')[0] ?? ''
}
