# Padrões de código

## Gerais

- Utilizar componentes funcionais do React.
- Utilizar TypeScript com tipagem explícita quando necessário. Não usar `any`; para dados externos,
  usar `unknown` e validar (ver `isMockDatabase` e os `isX` em `config/`).
- Priorizar componentes pequenos e reutilizáveis.
- Evitar duplicação de código.
- Manter separação de responsabilidades: telas não acessam `services/mocks/` diretamente, só os serviços.
- Utilizar nomes claros e descritivos.
- Funções exportadas e decisões não óbvias levam um comentário curto (JSDoc) em português.
- Funções de cálculo e formatação ficam em `utils/` e recebem `now` por parâmetro quando dependem da
  data, para serem testáveis.
- Durante a renderização, não chamar `Date.now()`: usar o hook `useNow()` (o oxlint acusa).

## Estados obrigatórios das telas

Toda tela que carrega dados trata **carregamento, erro e ausência de resultados**:

- Carregamento: `LoadingState` ou `Skeleton`.
- Erro: `StatusMessage tone="error"` com a mensagem de `getErrorMessage(error)` e o botão "Tentar novamente".
- Vazio: `StatusMessage` com título e orientação do próximo passo.
- Dados remotos: `useAsync` (telas públicas) ou `useRemoteData` (painéis: `reload`, `setData`,
  `keepPreviousData`). A função de carga deve ser estável (`useCallback`).

## Tratamento de erros

- Os serviços lançam `ServiceError` (regra de negócio, com mensagem pronta para o usuário) ou
  `AuthorizationError` (`services/errors.ts`).
- A interface exibe `getErrorMessage(error)`: mensagens de erros inesperados nunca chegam ao usuário.
- Ações com feedback usam toasts: `showToast(mensagem, tom)` de `hooks/useToast.ts`.
- Validação de formulário: funções puras em `utils/*Validation.ts`, que devolvem um objeto de erros por campo.

## Interface

- Garantir responsividade para desktop e dispositivos móveis (mobile-first).
- Considerar acessibilidade durante o desenvolvimento (detalhes em `components-and-styles.md`).
- Textos em português do Brasil; números e datas com `Intl` / utilitários de `utils/format.ts` e `utils/date.ts`.

## Dependências e configurações

- Não adicionar dependências sem necessidade real e sem aprovação do usuário.
- Não alterar `vite.config.ts`, `vitest.config.ts`, `tsconfig*.json` e `.oxlintrc.json` sem motivo claro.
