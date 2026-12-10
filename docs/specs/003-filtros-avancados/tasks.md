# 003 — Filtros avançados e ordenação da busca · Tarefas

| Campo | Valor |
| --- | --- |
| Spec | [spec.md](spec.md) |
| Plano | [plan.md](plan.md) |
| Progresso | 6/6 concluídas |

Legenda: `[ ]` pendente · `[~]` em andamento · `[x]` concluída · `[!]` bloqueada (explique)

## Dados e regras

- [x] **T01** — Tipos, opções e guards.
  - Arquivos: `src/interfaces/SearchFiltersInterface.ts`, `src/config/searchOptions.ts`
  - Depende de: —
  - Pronto quando: campos novos tipados; opções com rótulos; guards rejeitam valores desconhecidos.

- [x] **T02** — Funções puras de filtro e ordenação.
  - Arquivos: `src/utils/searchFilters.ts`, `src/utils/searchFilters.test.ts`
  - Depende de: T01
  - Pronto quando: testes de CA-01, CA-02 (RN-02) e CA-05 (RN-05) passam.

- [x] **T03** — Serviço e URL.
  - Arquivos: `src/services/professionalService.ts`, `src/hooks/useSearchFilters.ts`
  - Depende de: T02
  - Pronto quando: `searchProfessionals` aplica os filtros e a ordenação; parâmetros novos lidos e
    gravados, inválidos ignorados; ordem padrão inalterada.

## Interface

- [x] **T04** — Grupos novos no painel de filtros.
  - Arquivos: `src/components/SearchFiltersPanel/`
  - Depende de: T03
  - Pronto quando: "Avaliação", "Prazo de resposta" e "Perfil" em `fieldset`; "Limpar filtros" considera
    os campos novos.

- [x] **T05** — Seletor "Ordenar por" e chips.
  - Arquivos: `src/pages/Search/Search.tsx` (+ scss), `src/pages/Search/SearchAdvancedFilters.test.tsx`
  - Depende de: T04
  - Pronto quando: seletor visível no mobile sem abrir o painel; chips para todos os filtros novos e a
    ordenação (exceto relevância); testes de CA-01 a CA-06 passam.

## Validação final

- [x] **T06** — `npm run lint`, `npm run test`, `npm run build`; spec `Concluída`; índice e `CLAUDE.md` §4.6
  atualizados.

## Registro

| Data | Tarefa | Observação |
| --- | --- | --- |
| 2026-12-10 | T01 | Também criado `EMPTY_SEARCH_FILTERS`, usado por um teste antigo que montava os filtros à mão. |
| 2026-12-10 | T02–T03 | `byFeaturedThenName` virou `compareByRelevance` em `utils/searchFilters.ts` (mesma regra, usada também pelos destaques). |
| 2026-12-10 | T04 | "Limpar filtros" aparece com qualquer campo preenchido, inclusive a ordenação. |
| 2026-12-10 | T05 | A contagem do botão "Filtros" (mobile) não inclui a ordenação, que fica fora do painel. |
| 2026-12-10 | T06 | Lint sem avisos, 393 testes, build OK. |
