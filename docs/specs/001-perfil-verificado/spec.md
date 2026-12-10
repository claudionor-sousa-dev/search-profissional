# 001 — Perfil verificado

| Campo | Valor |
| --- | --- |
| Status | Concluída |
| Criada em | 2026-12-10 |
| Atualizada em | 2026-12-10 |
| Plano | [plan.md](plan.md) |
| Tarefas | [tasks.md](tasks.md) |

## 1. Objetivo

Permitir que prestadores solicitem a verificação do perfil e que a equipe da plataforma aprove ou
rejeite o pedido, exibindo um selo público nos perfis verificados.

## 2. Contexto e problema

Clientes contratam pessoas que não conhecem e precisam de sinais de confiança. Hoje o perfil público
mostra avaliações, disponibilidade e galeria, mas nada indica que a plataforma conferiu a identidade do
prestador. O painel administrativo já existe (`src/pages/AdminPanel/`), com a lista e o detalhe de
prestadores, então há estrutura compatível para a análise dos pedidos.

## 3. Requisitos funcionais

- **RF-01** — O cadastro do prestador deve ter um status de verificação: não solicitada, em análise,
  verificado ou rejeitado.
- **RF-02** — O prestador deve poder solicitar a verificação pelo painel, confirmando os dados de
  identificação já cadastrados (nome, tipo e CPF/CNPJ), e acompanhar o status. Não há envio de arquivos.
- **RF-03** — Em caso de rejeição, o prestador deve ver o motivo e poder solicitar novamente.
- **RF-04** — O administrador deve ter uma página própria "Verificações" no painel administrativo, com
  os pedidos em análise e os já analisados, e aprovar ou rejeitar cada um (a rejeição exige motivo).
  O detalhe do prestador mostra o status e leva a essa página.
- **RF-05** — Perfis verificados devem exibir um selo no perfil público e no card da busca.

## 4. Requisitos não funcionais

- **RNF-01** — Responsivo e acessível: o selo tem texto (não só ícone) e nome acessível.
- **RNF-02** — Estados de carregamento, erro e vazio no painel e no admin.
- **RNF-03** — Sem novas dependências.

## 5. Regras de negócio

- **RN-01** — Só o administrador com a permissão adequada aprova ou rejeita pedidos.
- **RN-02** — Documentos e dados enviados para verificação **nunca** aparecem no perfil público nem
  na busca.
- **RN-03** — Se o prestador alterar nome, tipo ou CPF/CNPJ com o perfil verificado ou em análise, o
  status volta para "não solicitada" e o selo sai do perfil. O painel avisa antes de salvar.
  Alterações feitas pelo administrador não mudam o status.
- **RN-04** — Só é possível solicitar com nome e CPF/CNPJ preenchidos e com status "não solicitada"
  ou "rejeitado".

## 6. Critérios de aceitação

- **CA-01** — Dado um prestador sem verificação, quando ele solicita a verificação, então o status
  passa a "em análise" e o pedido aparece para o administrador.
- **CA-02** — Dado um pedido em análise, quando o administrador aprova, então o perfil público e o
  card exibem o selo "Perfil verificado".
- **CA-03** — Dado um pedido em análise, quando o administrador rejeita sem informar o motivo, então a
  ação é bloqueada com mensagem de validação.
- **CA-04** — Dado um pedido rejeitado, o prestador vê o motivo e pode solicitar de novo.
- **CA-05** — Nenhum dado de documento aparece no HTML do perfil público.
- **CA-06** — Um prestador não consegue aprovar o próprio pedido (o serviço recusa).
- **CA-07** — Dado um perfil verificado, quando o prestador altera o CPF/CNPJ e confirma o aviso, então
  o selo some e o status volta para "não solicitada".

## 7. Fora do escopo

- Envio de documentos (imagens) e validação automática ou integração com serviços externos de identidade.
- Histórico de pedidos anteriores (só o último resultado é guardado).
- Filtro "somente verificados" na busca (faz parte da spec 003).

## 8. Restrições e dependências

- Backend indefinido: dados na base simulada (exige incrementar `DATABASE_VERSION`).

## 9. Decisões

| Data | Questão | Decisão |
| --- | --- | --- |
| 2026-12-10 | O que o prestador envia? | Só confirma os dados já cadastrados (sem upload) |
| 2026-12-10 | Alteração de nome/documento de perfil verificado | Perde o selo; precisa solicitar de novo |
| 2026-12-10 | Onde o admin analisa | Página própria "Verificações", com atalho no detalhe do prestador |
