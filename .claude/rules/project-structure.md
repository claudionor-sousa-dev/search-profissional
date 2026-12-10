# Estrutura do projeto e nomenclatura

Organizar o projeto de maneira clara, modular e escalável, priorizando a separação de responsabilidades.
Essa estrutura deve ser seguida em todas as novas implementações e alterações.

## Diretórios de `src/`

```text
src/
  components/   componentes reutilizáveis (um por pasta)
  pages/        páginas (uma por pasta); subcomponentes exclusivos em pages/X/components/
  interfaces/   contratos e modelos de dados (um arquivo por domínio)
  services/     fronteira de dados; services/mocks/ simula o backend
  hooks/        hooks personalizados do React (useX.ts)
  utils/        funções puras reutilizáveis
  config/       constantes, opções de formulário, rotas (app.ts), navegação, permissões
  routes/       AppRoutes, ProtectedRoute, GuestRoute, lazyPage
  styles/       global.scss (tokens e temas) e _mixins.scss
  test/         setup do Vitest e utilitários de teste
  assets/       imagens e recursos estáticos (criar só quando houver arquivos)
```

Adaptar conforme a necessidade, sem criar pastas desnecessárias.

## Componentes e páginas

```text
components/
  ProfessionalCard/
    ProfessionalCard.tsx
    ProfessionalCard.module.scss
    ProfessionalCard.test.tsx   (quando houver comportamento relevante)
    index.ts                    export { ProfessionalCard } from './ProfessionalCard'

pages/
  ProviderPanel/
    ProviderQuotes/
      ProviderQuotes.tsx
      ProviderQuotes.module.scss
      ProviderQuotes.test.tsx
      index.ts
      components/QuoteRequestCard/   subcomponente usado só por esta página
```

- Um componente principal por pasta. Não agrupar vários componentes em arquivos ou pastas genéricas.
- Separar implementação, estilos e exportações (`index.ts`).
- Exportações nomeadas (`export function Nome`). Só `App.tsx` usa `export default`.
- Páginas são carregadas sob demanda com `lazyPage(() => import('...'), 'Nome')` em `routes/AppRoutes`.
- Exceção existente: `pages/ProfessionalProfile/` contém `ProfessionalProfileContent.tsx` e
  `ProfessionalProfileSkeleton.tsx` na própria pasta. Para casos novos, prefira `components/`.

## Interfaces e tipagens

- Usar a pasta `interfaces/` (não `types/`), com arquivos `NomeDoDominioInterface.ts`.
- `interface` para contratos e modelos; `type` para unions, aliases e tipos auxiliares.
- Não misturar domínios no mesmo arquivo.

## Nomenclatura

| Item | Padrão | Exemplo |
| --- | --- | --- |
| Componentes e páginas | PascalCase | `QuoteRequestDialog` |
| Hooks | `useAlgo` | `useSearchFilters` |
| Serviços | `algoService.ts` | `reviewService.ts` |
| Constantes de config | UPPER_SNAKE_CASE | `QUOTE_DEADLINE_OPTIONS` |
| Identificadores no código | inglês | `getMyQuoteRequests` |
| Valores de domínio (unions) | português, kebab-case | `'nova' \| 'respondida'`, `'esta-semana'` |
| Rotas | português | `/painel/orcamentos` (em `config/app.ts`, `ROUTES`) |
| Textos da interface e comentários | português | |

## Regras obrigatórias de organização

- Manter cada componente e página em sua própria pasta.
- Não criar arquivos gigantes concentrando várias funcionalidades.
- Manter nomes claros e consistentes.
- Atualizar os imports quando arquivos forem reorganizados.
- Evitar duplicação de código; procurar antes em `components/`, `hooks/` e `utils/`.
- Não criar abstrações ou estruturas desnecessariamente complexas.
- Rotas novas: adicionar o caminho em `ROUTES` (`config/app.ts`), a rota em `AppRoutes` e, no
  painel, o item em `config/navigation.ts`.
