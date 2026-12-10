---
paths:
  - "src/**/*.test.ts"
  - "src/**/*.test.tsx"
  - "src/test/**"
---

# Testes

- Vitest + Testing Library + `user-event` + jsdom. Arquivo ao lado do código: `Nome.test.ts(x)`.
- `describe`/`it` em português, descrevendo o comportamento ("filtra as avaliações sem resposta").
- Teste só comportamentos relevantes: regras de negócio, validações, fluxos de tela e permissões.
  Não teste detalhes de implementação nem estilos.
- O setup (`src/test/setup.ts`) já recria a base simulada, limpa `localStorage`/`sessionStorage`, encerra
  a sessão e zera a latência a cada teste. Não repita isso nos testes.
- Use os utilitários de `src/test/test-utils.tsx`: `renderApp(rota)`, `renderWithRouter`,
  `signIn('provider' | 'admin')`, `getSection`, `getRow`, `currentPath`, `createImageFile`,
  `mockMediaQuery`, `setFixedDate` (com `vi.useRealTimers()` no `afterEach`).
- Consultas por papel e nome acessível (`getByRole`, `getByLabelText`), que também validam a acessibilidade.
  Evite `getByTestId`.
- O jsdom concatena textos de elementos vizinhos sem espaço no nome acessível. Use regex como
  `/4,1\s*\(8 avaliações\)/` quando necessário.
- Estado esperado: compare com a base (`readDatabase()`) em vez de números fixos quando o seed puder mudar.
- Funções de `utils/` recebem `now` e são testadas com datas fixas.
- Para rodar um arquivo, filtre pelo nome (`npm run test -- ProviderQuotes`). O filtro pelo caminho da
  pasta já falhou com "Vitest failed to find the runner" no Windows.
