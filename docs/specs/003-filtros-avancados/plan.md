# 003 — Filtros avançados e ordenação da busca · Plano técnico

| Campo | Valor |
| --- | --- |
| Spec | [spec.md](spec.md) |
| Status | Concluído |
| Atualizado em | 2026-12-10 |

## 1. Análise técnica

O que já existe e será reaproveitado:

- **Filtros na URL**: `hooks/useSearchFilters.ts` lê e grava os parâmetros (`PARAM`), ignora valores
  desconhecidos (`parseAvailability`) e expõe `buildSearchQueryString`, usado também por `SearchBar`,
  `Home`, `CategoryGrid`, `Footer`, perfil público e assistente (sempre com filtros parciais).
- **Filtragem**: `professionalService.searchProfessionals(filters)` encadeia `filter(...)` e ordena com
  `byFeaturedThenName` (a "relevância" atual).
- **Painel**: `SearchFiltersPanel` com grupos de rádio (disponibilidade, categoria), `Checkbox`
  (emergência), botão "Limpar filtros" e versão em tela cheia no mobile.
- **Chips**: `Search.tsx` monta `activeFilters` e remove cada um com `updateFilters({ chave: '' })`.
- **Dados**: `rating.average` / `rating.total` (`RatingSummary`), `gallery`, `verified`,
  `availability.responseTime` (`ResponseTime`, rótulos em `RESPONSE_TIME_OPTIONS`).
- **Componentes**: `SelectField`, `Checkbox`.

Lacunas: não há ordenação nem os quatro filtros novos.

## 2. Arquitetura envolvida

Painel / seletor → `useSearchFilters` (URL) → `searchProfessionals` → funções puras em
`utils/searchFilters.ts`.

Decisões:
- **A ordenação entra em `SearchFilters` (`sort`)**, como os demais parâmetros: um só objeto vai da URL
  ao serviço, e os chips e o "Limpar filtros" já tratam todos os campos de forma uniforme.
  Relevância é o valor vazio, então não aparece na URL nem como chip (RN-06).
- **Valores na URL em português** (`avaliacao=4`, `fotos=sim`, `resposta=ate-3h`, `verificados=sim`,
  `ordem=avaliacao|resposta`), validados por guards em `config/searchOptions.ts`; valor inválido vira
  vazio (RNF-02, CA-04).
- **Regras de filtro e comparação em `utils/searchFilters.ts`** (puras e testáveis), chamadas pelo
  serviço. *Descartado*: deixar tudo dentro do serviço, que já concentra muitos `matches*`.
- **Prazo de resposta por posição** na lista `RESPONSE_TIME_OPTIONS`, que já está em ordem crescente
  (RN-05). O filtro não oferece "48 horas", que equivale a qualquer prazo.

## 3. Modelo de dados

- `interfaces/SearchFiltersInterface.ts`: novos campos `minRating: RatingFilter`
  (`'' | '3' | '4' | '4.5'`), `withPhotos: '' | 'sim'`, `maxResponseTime: '' | ResponseTime`,
  `verified: '' | 'sim'`, `sort: SearchSort` (`'' | 'avaliacao' | 'resposta'`).
- `MockDatabase`: sem mudanças (versão continua 7).
- Backend futuro: os mesmos parâmetros no endpoint de busca, com filtragem e ordenação no servidor.

## 4. Arquivos afetados

| Ação | Arquivo | Motivo |
| --- | --- | --- |
| Criar | `src/config/searchOptions.ts` | Opções, rótulos e guards dos filtros novos e da ordenação |
| Criar | `src/utils/searchFilters.ts` (+ teste) | `matchesMinRating`, `matchesResponseTime`, `compareProfessionals` |
| Alterar | `src/interfaces/SearchFiltersInterface.ts` | Campos novos |
| Alterar | `src/hooks/useSearchFilters.ts` | Parâmetros novos e validação |
| Alterar | `src/services/professionalService.ts` | Aplicar filtros e ordenação |
| Alterar | `src/components/SearchFiltersPanel/` | Grupos "Avaliação", "Prazo de resposta" e "Perfil" |
| Alterar | `src/pages/Search/Search.tsx` (+ scss) | Seletor "Ordenar por" e chips novos |
| Criar | `src/pages/Search/SearchAdvancedFilters.test.tsx` | Testes de página dos critérios |

## 5. Estratégia de implementação

1. Tipos, opções e guards (`SearchFiltersInterface`, `config/searchOptions.ts`).
2. Funções puras e testes (`utils/searchFilters.ts`).
3. Serviço: filtros e ordenação em `searchProfessionals`.
4. `useSearchFilters`: ler e gravar os parâmetros novos.
5. Painel de filtros com os grupos novos e `hasFilters` atualizado.
6. Página: seletor de ordenação e chips; testes de página.
7. Validação e documentação.

Cada passo compila e passa nos testes sozinho; a interface só muda nos passos 5 e 6.

## 6. Impactos

- **Busca**: a ordem padrão não muda. Os links que montam URLs de busca continuam iguais.
- **SearchBar na própria busca**: ao enviar texto ou cidade, mantém o comportamento atual (gera uma
  busca nova só com texto e cidade); não faz parte desta spec.
- **Dados no navegador**: sem mudança na base simulada.
- **Bundle**: só a página de busca cresce um pouco; sem dependências novas.
- **Acessibilidade**: grupos em `fieldset`/`legend`, seletor com rótulo visível, contagem em
  `aria-live` (já existente); no mobile, o seletor fica ao lado do botão "Filtros".

## 7. Estratégia de testes

| Critério | Teste | Tipo |
| --- | --- | --- |
| CA-01 | `searchFilters.test.ts` — avaliação mínima; `SearchAdvancedFilters.test.tsx` — "filtra por 4 estrelas ou mais" | util / página |
| CA-02 | `searchFilters.test.ts` — ordem por avaliação com sem avaliações por último; página — "ordena por melhor avaliados" | util / página |
| CA-03 | página — "restaura filtros e ordenação da URL" | página |
| CA-04 | página — "ignora parâmetros inválidos" | página |
| CA-05 | `searchFilters.test.ts` — prazo de resposta e ordem; página — "filtra por até 3 horas" | util / página |
| CA-06 | página — "filtra com fotos e verificados e remove pelo chip" | página |

Os testes comparam com a base (`readDatabase()` / serviço) em vez de nomes fixos, quando o seed puder
mudar. Validação final: `npm run lint`, `npm run test`, `npm run build`.

## 8. Riscos

- Painel mais longo no mobile → grupos novos curtos, depois de "Disponibilidade" e antes de
  "Categoria", que é o mais longo.
- Seed sem perfis suficientes para algum filtro → os testes verificam no seed antes e, se preciso,
  ajustam dados dentro do próprio teste com `writeDatabase`.
