---
name: frontend-development
description: Cria ou altera componentes, páginas, rotas e estilos SCSS seguindo os padrões do projeto (React 19, TypeScript, CSS Modules, acessibilidade e responsividade). Use ao implementar qualquer interface.
---

# frontend-development — Componentes, páginas e estilos

## Objetivo

Entregar interfaces consistentes com o restante do projeto, reaproveitando os componentes base e
cobrindo carregamento, erro, vazio, mobile e teclado.

## Quando usar

Ao criar ou alterar algo em `src/components/`, `src/pages/`, `src/routes/` ou `src/styles/`.

## Contexto necessário

- Regras: `.claude/rules/project-structure.md`, `code-standards.md`, `components-and-styles.md`.
- Tokens e temas: `src/styles/global.scss`; mixins: `src/styles/_mixins.scss`.
- Rotas: `src/config/app.ts` (`ROUTES`), `src/routes/AppRoutes/AppRoutes.tsx`, `src/config/navigation.ts`.
- Exemplos de estrutura: [reference/examples.md](reference/examples.md).

## Processo

1. **Procure antes de criar**: existe componente, hook ou util parecido? (`src/components`, `src/hooks`,
   `src/utils`). Prefira estender com uma prop opcional a duplicar.
2. **Decida o lugar**:
   - reutilizável → `src/components/Nome/`;
   - exclusivo de uma página → `src/pages/.../Pagina/components/Nome/`.
3. **Crie a pasta** com `Nome.tsx`, `Nome.module.scss` e `index.ts` (export nomeado). Siga os exemplos.
4. **Dados**: a tela consome serviços via `useAsync`/`useRemoteData`, nunca `services/mocks/`.
5. **Estados**: carregamento, erro (com "Tentar novamente") e vazio.
6. **Estilos**: mobile-first com `@include up($bp-…)`, só tokens `var(--…)`. Confira o tema escuro.
7. **Acessibilidade**: nomes acessíveis, foco visível, ordem dos títulos, `aria-live` em mudanças
   dinâmicas, informação não só por cor.
8. **Página nova**:
   - caminho em `ROUTES`;
   - `lazyPage` + `<Route>` em `AppRoutes`;
   - item de navegação, se for do painel;
   - `useDocumentTitle`.
9. **Testes** do comportamento (skill `testing`), depois `npm run lint` e os testes relacionados.

## Restrições

- Sem novas bibliotecas de UI, ícones, gráficos ou estilos.
- Não alterar a identidade visual nem componentes base fora do escopo. Se precisar, explique antes.
- Sem `any`, sem `dangerouslySetInnerHTML`, sem `Date.now()` no render (use `useNow`).

## Critérios de qualidade

- [ ] Funciona em 360px de largura e no desktop.
- [ ] Operável só pelo teclado, com foco visível.
- [ ] Temas claro e escuro legíveis.
- [ ] Estados de carregamento, erro e vazio presentes.
- [ ] Textos em português, sem números ou datas formatados à mão.
- [ ] Lint e testes passando.
