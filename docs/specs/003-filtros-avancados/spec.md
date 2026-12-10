# 003 — Filtros avançados e ordenação da busca

| Campo | Valor |
| --- | --- |
| Status | Concluída |
| Criada em | 2026-12-10 |
| Atualizada em | 2026-12-10 |
| Plano | [plan.md](plan.md) |
| Tarefas | [tasks.md](tasks.md) |

## 1. Objetivo

Ampliar os filtros da busca e permitir ordenar os resultados, usando apenas dados que já existem.

## 2. Contexto e problema

A busca (`src/pages/Search/`) já filtra por texto, categoria, cidade, disponibilidade ("hoje" /
"em breve") e atendimento emergencial, com os filtros na URL (`hooks/useSearchFilters.ts`) e no painel
existente (`SearchFiltersPanel`). Não há ordenação. Avaliações (`rating`), galeria, prazo de resposta
(`availability.responseTime`) e o selo de verificado (`verified`, spec 001) já estão no modelo
`Professional`.

## 3. Requisitos funcionais

- **RF-01** — Filtro de avaliação mínima, com as faixas: qualquer, 3 estrelas ou mais, 4 ou mais e
  4,5 ou mais (escolha única).
- **RF-02** — Filtro "com fotos na galeria".
- **RF-03** — Filtro de prazo máximo de resposta: qualquer prazo, até 1 hora, até 3 horas, no mesmo dia,
  até 24 horas.
- **RF-04** — Filtro "somente verificados".
- **RF-05** — Ordenação: relevância (atual), melhor avaliados, resposta mais rápida. O seletor
  "Ordenar por" fica acima da lista, ao lado da contagem, visível no mobile sem abrir o painel.
- **RF-06** — Todos os filtros e a ordenação ficam na URL e aparecem como chips removíveis.

## 4. Requisitos não funcionais

- **RNF-01** — Usar o painel de filtros existente (desktop e mobile).
- **RNF-02** — URLs antigas continuam funcionando (parâmetros inválidos são ignorados).
- **RNF-03** — Sem novas dependências.

## 5. Regras de negócio

- **RN-01** — Adicionar apenas filtros suportados pelos dados existentes.
- **RN-02** — Na ordenação por avaliação, perfis sem avaliações ficam por último. Empates na média
  são desempatados pelo número de avaliações.
- **RN-03** — Os filtros de disponibilidade e emergencial já existentes são mantidos como estão.
- **RN-04** — Perfis sem avaliações não aparecem quando há avaliação mínima escolhida.
- **RN-05** — O prazo de resposta segue a ordem 1 hora < 3 horas < mesmo dia < 24 horas < 48 horas:
  o filtro mostra quem responde no prazo escolhido ou mais rápido.
- **RN-06** — "Relevância" é a ordem atual (destaques primeiro, depois por nome) e é o padrão; ela não
  vira chip nem parâmetro na URL.

## 6. Critérios de aceitação

- **CA-01** — Dado o filtro "4+ estrelas", então só aparecem profissionais com média ≥ 4.
- **CA-02** — Dada a ordenação "melhor avaliados", então a lista segue a média, decrescente, com os
  sem avaliações por último.
- **CA-03** — Dada uma URL com filtros e ordenação, ao abrir a página, então o estado é restaurado
  (painel, seletor e chips).
- **CA-04** — Dado um parâmetro inválido na URL, então ele é ignorado sem erro.
- **CA-05** — Dado o filtro "até 3 horas", então só aparecem profissionais que respondem em até 1 ou
  3 horas; dada a ordenação "resposta mais rápida", a lista segue essa ordem.
- **CA-06** — Dados os filtros "com fotos" e "somente verificados", então só aparecem perfis com
  galeria e com o selo, respectivamente; remover o chip desfaz o filtro.

## 7. Fora do escopo

- Ordenação "mais próximos": o modelo só tem cidade e regiões atendidas, sem coordenadas. Fica para
  quando houver backend com geolocalização ou CEP geocodificado (decisão de 2026-12-10).

## 8. Restrições e dependências

- RF-04 depende da spec 001 (concluída).

## 9. Questões em aberto

- [x] "Mais próximos" pode ser aproximado por "mesma cidade primeiro" ou fica para quando houver
  backend? → Fica para o backend.

## 10. Decisões

| Data | Decisão |
| --- | --- |
| 2026-12-10 | "Mais próximos" fica para o backend (sem coordenadas, seria igual ao filtro de cidade) |
| 2026-12-10 | Avaliação mínima com as faixas qualquer, 3+, 4+ e 4,5+ |
| 2026-12-10 | Seletor "Ordenar por" acima da lista, fora do painel de filtros |
