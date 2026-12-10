---
name: testing
description: Escreve e executa testes com Vitest e Testing Library, desde funções de utils e serviços até fluxos completos de página com rotas, login e base simulada. Use ao implementar comportamento novo, corrigir bugs ou cobrir critérios de aceitação de uma spec.
argument-hint: "[arquivo ou funcionalidade]"
---

# testing — Testes unitários e de integração

## Objetivo

Proteger regras de negócio e fluxos com testes rápidos, legíveis e estáveis.

## Quando usar

- Toda funcionalidade nova (os CAs da spec viram testes).
- Toda correção de bug (teste que falha antes e passa depois).

## Contexto necessário

- Regras: `.claude/rules/testing.md`.
- Setup e utilitários: `src/test/setup.ts`, `src/test/test-utils.tsx`, `src/test/browserMocks.ts`.
- Configuração: `vitest.config.ts` (jsdom, `src/**/*.test.{ts,tsx}`, cobertura v8).

## Escolha o nível

| O que testar | Onde | Exemplo existente |
| --- | --- | --- |
| Cálculo, formatação, validação | `utils/x.test.ts` com `now` fixo | `utils/performance.test.ts` |
| Regra de negócio, autorização, efeito na base | `services/xService.test.ts` | `services/quoteRequestService.test.ts` |
| Componente isolado com interação | `components/X/X.test.tsx` com `renderWithRouter` | `components/ReviewsSection/ReviewsSection.test.tsx` |
| Fluxo de página (integração) | `pages/.../X.test.tsx` com `renderApp('/rota')` | `pages/ProviderPanel/ProviderQuotes/ProviderQuotes.test.tsx` |

## Processo

1. Liste os comportamentos (ou os CAs) e escolha o menor nível que os verifica.
2. Escreva o teste em português, no formato "faz X quando Y".
3. Fluxos autenticados: `await signIn('provider' | 'admin')` antes de `renderApp`.
4. Aguarde a tela com `findBy…`; interaja com o `user` devolvido por `renderApp`/`renderWithRouter`.
5. Verifique o efeito visível e, quando for regra de dados, também na base (`readDatabase()`).
6. Rode só o arquivo: `npm run test -- NomeDoArquivo`. No final, `npm run test` completo.
7. Confirme que o teste falha se a regra for quebrada (inverta a condição mentalmente ou de fato).

## Exemplo (fluxo de página)

```tsx
async function openReviews() {
  await signIn('provider')
  const { user } = renderApp('/painel/avaliacoes')
  await screen.findByRole('list', { name: 'Distribuição das notas' })
  return user
}

it('filtra as avaliações sem resposta', async () => {
  const user = await openReviews()
  await user.selectOptions(screen.getByLabelText('Mostrar'), 'sem-resposta')
  expect(screen.getAllByRole('article')).toHaveLength(
    readDatabase().reviews.filter((r) => r.providerId === DEMO_PROVIDER_ID && !r.reply).length,
  )
})
```

## Restrições

- Não alterar `vitest.config.ts` ou o setup global sem necessidade e justificativa.
- Não usar `getByTestId` nem testar classes CSS.
- Não usar timers reais longos; para datas, `setFixedDate` + `vi.useRealTimers()` no `afterEach`.

## Critérios de qualidade

- Os testes passam isoladamente e em qualquer ordem.
- Os nomes descrevem o comportamento.
- Nenhum número mágico que dependa do seed sem explicação.
