# 003 — Filtros avançados e ordenação da busca

| Campo | Valor |
| --- | --- |
| Status | Rascunho |
| Criada em | 2026-12-10 |
| Atualizada em | 2026-12-10 |
| Plano | a criar (`/sdd-plan 003`) |
| Tarefas | a criar (`/sdd-tasks 003`) |

## 1. Objetivo

Ampliar os filtros da busca e permitir ordenar os resultados, usando apenas dados que já existem.

## 2. Contexto e problema

A busca (`src/pages/Search/`) já filtra por texto, categoria, cidade, disponibilidade ("hoje" /
"em breve") e atendimento emergencial, com os filtros na URL (`hooks/useSearchFilters.ts`) e no painel
existente (`SearchFiltersPanel`). Não há ordenação. Avaliações (`rating`), galeria e prazo de resposta
(`availability.responseTime`) já estão no modelo `Professional`.

## 3. Requisitos funcionais

- **RF-01** — Filtro de avaliação mínima (ex.: 4 estrelas ou mais).
- **RF-02** — Filtro "com fotos na galeria".
- **RF-03** — Filtro de prazo máximo de resposta.
- **RF-04** — Filtro "somente verificados" (**depende da spec 001**).
- **RF-05** — Ordenação: relevância (atual), melhor avaliados, resposta mais rápida.
- **RF-06** — Todos os filtros e a ordenação ficam na URL e aparecem como chips removíveis.

## 4. Requisitos não funcionais

- **RNF-01** — Usar o painel de filtros existente (desktop e mobile).
- **RNF-02** — URLs antigas continuam funcionando (parâmetros inválidos são ignorados).
- **RNF-03** — Sem novas dependências.

## 5. Regras de negócio

- **RN-01** — Adicionar apenas filtros suportados pelos dados existentes.
- **RN-02** — Na ordenação por avaliação, perfis sem avaliações ficam por último.
- **RN-03** — Os filtros de disponibilidade e emergencial já existentes são mantidos como estão.

## 6. Critérios de aceitação

- **CA-01** — Dado o filtro "4+ estrelas", então só aparecem profissionais com média ≥ 4.
- **CA-02** — Dada a ordenação "melhor avaliados", então a lista segue a média, decrescente.
- **CA-03** — Dada uma URL com filtros e ordenação, ao abrir a página, então o estado é restaurado.
- **CA-04** — Dado um parâmetro inválido na URL, então ele é ignorado sem erro.

## 7. Fora do escopo

- Ordenação "mais próximos": o modelo só tem cidade e regiões atendidas, sem coordenadas. Exigiria
  geolocalização ou CEP geocodificado (ver questões em aberto).

## 8. Restrições e dependências

- RF-04 só depois da spec 001 concluída.

## 9. Questões em aberto

- [ ] "Mais próximos" pode ser aproximado por "mesma cidade primeiro" ou fica para quando houver backend?
