---
paths:
  - "src/services/**"
  - "src/interfaces/**"
  - "src/config/**"
---

# Serviços e base simulada

O backend ainda não existe. Os serviços (`src/services/*Service.ts`) são a **fronteira que será trocada
por chamadas HTTP**: mantenha as assinaturas como se fossem uma API.

## Serviços

- Toda função pública devolve `Promise` usando `simulateRequest(() => ..., latênciaMs)`
  (`services/mocks/latency.ts`), que também devolve uma cópia dos dados, como faria uma API.
- Autorização em todo serviço que lê ou altera dados privados, como o backend fará:
  `requireUser(permission?)` ou `requireOwnProvider()` (`services/mocks/authorization.ts`).
  Nunca confiar apenas no `ProtectedRoute`.
- Revalidar no serviço tudo que vem de formulários públicos (o formulário pode ser contornado).
- Erros: `ServiceError` com mensagem em português pronta para o usuário; `AuthorizationError` para acesso.
- Registro de métricas e outras ações que o usuário não espera nunca devem falhar de forma visível
  (ver `performanceService.recordProfileEvent`).

## Base simulada (`services/mocks/`)

- Leitura com `readDatabase()` e escrita **somente** com `writeDatabase(draft => ...)` (atômica).
- Mudou o formato da `MockDatabase`? Incremente `DATABASE_VERSION` (com o comentário do motivo) e
  atualize `isMockDatabase` e `createSeedDatabase`. Bases antigas são recriadas.
- Seeds determinísticos, com datas relativas a `now`, em `services/mocks/<dominio>.ts`.
  Dados pessoais sempre fictícios.
- Novos dados ligados a um prestador entram na exclusão em cascata de `adminProviderService.deleteProvider`.
- Novo campo editável em `ProviderAccount`: incluir em `SELF_EDITABLE_FIELDS` (`providerAccountService`)
  e/ou `ADMIN_EDITABLE_FIELDS` (`adminProviderService`) e validar em `validatePatch`
  (`services/mocks/providerRepository.ts`). Sem isso, o campo é descartado silenciosamente ao salvar.
- O modelo público (`Professional`) é montado por `toProfessional` (`utils/providerMapper.ts`). Nunca
  expor dados internos (documento, e-mail, assinatura) no perfil público.

## Contratos

- Interfaces do domínio em `src/interfaces/<Dominio>Interface.ts`.
- Opções de formulário, rótulos e limites em `src/config/<dominio>Options.ts`, com guardas de tipo `isX`.
