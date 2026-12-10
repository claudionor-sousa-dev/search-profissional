# 002 — Favoritos

| Campo | Valor |
| --- | --- |
| Status | Rascunho |
| Criada em | 2026-12-10 |
| Atualizada em | 2026-12-10 |
| Plano | a criar (`/sdd-plan 002`) |
| Tarefas | a criar (`/sdd-tasks 002`) |

## 1. Objetivo

Permitir que o cliente salve profissionais como favoritos e os encontre depois numa lista própria.

## 2. Contexto e problema

O cliente costuma comparar vários profissionais antes de contratar e não tem conta na plataforma
(o login existe só para prestadores e administradores). Hoje ele precisa repetir a busca para voltar a
um perfil.

## 3. Requisitos funcionais

- **RF-01** — Botão de favoritar no card do profissional (`ProfessionalCard`) e no perfil público.
- **RF-02** — Página com a lista de favoritos, acessível pela navegação principal.
- **RF-03** — Remover um favorito pela lista, pelo card ou pelo perfil.
- **RF-04** — Os favoritos persistem no navegador (sem conta).
- **RF-05** — Estado vazio com caminho para a busca.

## 4. Requisitos não funcionais

- **RNF-01** — O botão informa o estado (`aria-pressed`) e tem nome acessível com o nome do profissional.
- **RNF-02** — A contagem de favoritos fica sincronizada entre páginas e abas.
- **RNF-03** — Sem novas dependências.

## 5. Regras de negócio

- **RN-01** — Um profissional desativado ou removido não aparece na lista (sem erro para o usuário).
- **RN-02** — Os favoritos são dados do navegador do cliente, não da base de prestadores.

## 6. Critérios de aceitação

- **CA-01** — Dado um card na busca, quando o cliente favorita, então o botão muda de estado e o
  profissional aparece na lista de favoritos.
- **CA-02** — Dado um favorito, quando a página é recarregada, então ele continua salvo.
- **CA-03** — Dada a lista vazia, então aparece a mensagem de estado vazio com link para a busca.
- **CA-04** — Dado um favorito cujo perfil foi desativado, então ele não é exibido na lista.

## 7. Fora do escopo

- Sincronizar favoritos entre dispositivos (depende de conta de cliente e backend).

## 8. Restrições e dependências

- Persistência local (`localStorage`), separada da base simulada `achei-mock-db`.

## 9. Questões em aberto

- [ ] Onde fica o acesso à lista: no cabeçalho (com contador) ou só no menu?
