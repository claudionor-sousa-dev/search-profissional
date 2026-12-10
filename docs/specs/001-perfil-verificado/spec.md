# 001 — Perfil verificado

| Campo | Valor |
| --- | --- |
| Status | Rascunho |
| Criada em | 2026-12-10 |
| Atualizada em | 2026-12-10 |
| Plano | a criar (`/sdd-plan 001`) |
| Tarefas | a criar (`/sdd-tasks 001`) |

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
- **RF-02** — O prestador deve poder solicitar a verificação pelo painel e acompanhar o status.
- **RF-03** — Em caso de rejeição, o prestador deve ver o motivo e poder solicitar novamente.
- **RF-04** — O administrador deve ver os pedidos em análise e aprovar ou rejeitar cada um
  (a rejeição exige motivo).
- **RF-05** — Perfis verificados devem exibir um selo no perfil público e no card da busca.

## 4. Requisitos não funcionais

- **RNF-01** — Responsivo e acessível: o selo tem texto (não só ícone) e nome acessível.
- **RNF-02** — Estados de carregamento, erro e vazio no painel e no admin.
- **RNF-03** — Sem novas dependências.

## 5. Regras de negócio

- **RN-01** — Só o administrador com a permissão adequada aprova ou rejeita pedidos.
- **RN-02** — Documentos e dados enviados para verificação **nunca** aparecem no perfil público nem
  na busca.
- **RN-03** — Alterar dados de identidade (nome, CPF/CNPJ) de um perfil verificado deve ser tratado
  (ver questões em aberto).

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

## 7. Fora do escopo

- Validação automática de documentos ou integração com serviços externos de identidade.
- Filtro "somente verificados" na busca (faz parte da spec 003).

## 8. Restrições e dependências

- Backend indefinido: dados na base simulada (exige incrementar `DATABASE_VERSION`).
- Envio de arquivos no `localStorage` tem limite de espaço (ver questões em aberto).

## 9. Questões em aberto

- [ ] O pedido exige envio de documento (imagem) ou só a confirmação dos dados já cadastrados?
- [ ] O que acontece com o selo quando o prestador altera nome ou documento?
- [ ] A análise fica numa página própria do admin ou no detalhe do prestador?
