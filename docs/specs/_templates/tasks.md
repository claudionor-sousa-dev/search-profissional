# NNN — Nome da funcionalidade · Tarefas

| Campo | Valor |
| --- | --- |
| Spec | [spec.md](spec.md) |
| Plano | [plan.md](plan.md) |
| Progresso | 0/N concluídas |

Legenda: `[ ]` pendente · `[~]` em andamento · `[x]` concluída · `[!]` bloqueada (explique)

Cada tarefa deve caber em uma sessão curta, alterar poucos arquivos e terminar com o projeto compilando.

## Dados e serviços

- [ ] **T01** — Descrição curta e executável.
  - Arquivos: `src/interfaces/…`, `src/services/…`
  - Depende de: —
  - Pronto quando: tipos compilam; seed atualizado; `DATABASE_VERSION` incrementada.

## Interface

- [ ] **T02** — …
  - Arquivos: `src/components/…`
  - Depende de: T01
  - Pronto quando: estados de carregamento, erro e vazio; responsivo; acessível por teclado.

## Testes

- [ ] **T03** — Testes de CA-01 e CA-02.
  - Arquivos: `src/…/*.test.tsx`
  - Depende de: T02
  - Pronto quando: testes passam e falham se a regra for quebrada.

## Validação final

- [ ] **T04** — `npm run lint`, `npm run test` e `npm run build` sem erros; spec com status
  "Concluída"; índice `docs/specs/README.md` atualizado.

## Registro

| Data | Tarefa | Observação |
| --- | --- | --- |
| AAAA-MM-DD | T01 | … |
