---
paths:
  - "src/components/**"
  - "src/pages/**"
  - "src/styles/**"
  - "src/**/*.scss"
---

# Componentes, páginas e estilos

## Componentes

- Props tipadas em uma `interface NomeProps` no próprio arquivo, com comentário nas props não óbvias.
- Reutilizar os componentes base antes de criar novos: `Button`/`ButtonLink`/`ButtonAnchor`,
  `TextField`, `SelectField`, `TextAreaField`, `Checkbox`, `Switch`, `RadioCardGroup`,
  `SegmentedControl`, `Dialog`, `ConfirmDialog`, `SectionCard`, `PageHeader`, `StatCard`,
  `StatusBadge`, `StatusMessage`, `LoadingState`, `Skeleton`, `Icon` (SVG próprios, sem biblioteca).
- Ícones novos entram em `components/Icon/Icon.tsx`.
- Gráficos simples: `ColumnChart` (CSS puro, com dica e tabela acessível). Não adicionar biblioteca de gráficos.
- Links externos usam `ButtonAnchor`, que já aplica `target="_blank"` e `rel="noopener noreferrer"`.

## Estilos

- SCSS Modules: `Nome.module.scss`, importado como `styles` e com classes em camelCase.
- Combinar classes com `[styles.a, cond ? styles.b : ''].join(' ')` (padrão atual, sem biblioteca).
- Usar os tokens CSS de `styles/global.scss` (`--color-*`, `--radius-*`, `--shadow-*`) e nunca
  cores fixas em componentes, exceto quando o token não existir (documente o motivo).
- O tema escuro redefine os tokens em `[data-theme='dark']`; ajustes pontuais usam
  `:global([data-theme='dark']) &`.
- Mixins de `styles/_mixins.scss`: `up($bp)`/`down($bp)` com `$bp-sm` 600px, `$bp-md` 900px,
  `$bp-lg` 1200px (mobile-first), `focus-ring`, `form-control`, `form-grid`, `card-surface`,
  `line-clamp`, `visually-hidden-block`.
- Animações respeitam `prefers-reduced-motion` (já tratado globalmente e em `ScrollReveal`).
- Preservar a identidade visual existente; não redesenhar telas fora do escopo.

## Acessibilidade

- HTML semântico: `section`/`article` com `aria-labelledby`, listas com `ul`/`li`, títulos em ordem.
- Todo controle tem nome acessível (rótulo visível, `aria-label` ou texto oculto com `.visually-hidden`).
- Foco visível (`@include focus-ring`) e navegação completa por teclado.
- Mensagens dinâmicas usam `role="status"` / `aria-live="polite"`; erros de campo ligados por `aria-describedby`.
- Informação nunca transmitida só por cor (ícone + texto em status e badges).
- Alvos de toque de pelo menos 44px no mobile.

## Páginas

- Título da aba com `useDocumentTitle('Título')`.
- Páginas do painel usam `PageHeader` e o contexto `useProviderPanel()` (ou o equivalente do admin).
