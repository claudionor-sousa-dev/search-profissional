/** Ids das mensagens associadas a um campo (dica e erro), para `aria-describedby`. */
export function getFieldMessageIds(id: string) {
  return { hint: `${id}-hint`, error: `${id}-error` }
}

export function getFieldDescribedBy(id: string, { hint, error }: { hint?: unknown; error?: unknown }): string | undefined {
  const ids = getFieldMessageIds(id)
  // Quando há erro, a dica não é exibida (ver FormField).
  return (error ? ids.error : hint ? ids.hint : undefined)
}
