# 002 — Favoritos · Tarefas

| Campo | Valor |
| --- | --- |
| Spec | [spec.md](spec.md) |
| Plano | [plan.md](plan.md) |
| Progresso | 7/7 concluídas |

Legenda: `[ ]` pendente · `[~]` em andamento · `[x]` concluída · `[!]` bloqueada (explique)

## Dados e serviços

- [x] **T01** — Armazenamento dos favoritos no navegador e hook.
  - Arquivos: `src/utils/favorites.ts`, `src/hooks/useFavorites.ts`, `utils/favorites.test.ts`,
    `hooks/useFavorites.test.tsx`
  - Depende de: —
  - Pronto quando: ids validados ao ler, mais recente primeiro, limite de 100; sincroniza entre abas;
    funciona sem `localStorage`; testes de CA-02 e RNF-02 passam.

- [x] **T02** — Consulta de perfis públicos por id.
  - Arquivos: `src/services/professionalService.ts`
  - Depende de: —
  - Pronto quando: devolve só perfis públicos, na ordem recebida.

## Interface

- [x] **T03** — Ícone de coração e botão de favoritar.
  - Arquivos: `src/components/Icon/Icon.tsx`, `src/components/FavoriteButton/`
  - Depende de: T01
  - Pronto quando: `aria-pressed` e nome acessível com o nome do profissional; versões só ícone e com
    texto; teste de RNF-01 passa.

- [x] **T04** — Botão no card e no perfil público.
  - Arquivos: `src/components/ProfessionalCard/`, `src/pages/ProfessionalProfile/ProfessionalProfileContent.tsx` (+ scss)
  - Depende de: T03
  - Pronto quando: clicar no botão do card não abre o perfil; o botão não aparece na pré-visualização do
    prestador; teste de CA-05 passa.

- [x] **T05** — Coração com contador no cabeçalho.
  - Arquivos: `src/components/FavoritesLink/`, `src/components/Header/Header.tsx` (+ scss)
  - Depende de: T01
  - Pronto quando: visível no desktop e no mobile sem abrir o menu; nome acessível com a contagem.

- [x] **T06** — Página de favoritos e rota `/favoritos`.
  - Arquivos: `src/pages/Favorites/`, `src/config/app.ts`, `src/routes/AppRoutes/AppRoutes.tsx`
  - Depende de: T02, T04, T05
  - Pronto quando: estados de carregamento, erro e vazio; indisponíveis retirados da lista salva;
    testes de CA-01, CA-03 e CA-04 passam.

## Validação final

- [x] **T07** — `npm run lint`, `npm run test`, `npm run build`; spec `Concluída`; índice e `CLAUDE.md` §4.6
  atualizados.

## Registro

| Data | Tarefa | Observação |
| --- | --- | --- |
| 2026-12-10 | T01–T03 | Armazenamento em `achei-favorites` (fora da base simulada), hook com `useSyncExternalStore` e `FavoriteButton`. |
| 2026-12-10 | T04 | Desvio do plano: prop própria `allowFavorite` em `ProfessionalProfileContent`, em vez de reaproveitar `allowQuoteRequest`; a pré-visualização passa `false`. |
| 2026-12-10 | T05 | `FavoritesLink` ao lado da chave de tema, visível no mobile sem abrir o menu. |
| 2026-12-10 | T06 | A página carrega os perfis salvos ao abrir; remoções depois disso só filtram a lista (sem recarregar). |
| 2026-12-10 | T07 | Lint sem avisos, 380 testes, build OK. |
