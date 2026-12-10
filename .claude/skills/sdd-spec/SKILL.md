---
name: sdd-spec
description: Cria ou atualiza a especificação (spec.md) de uma funcionalidade em docs/specs/NNN-nome/. Use quando o usuário pedir uma funcionalidade nova ou uma mudança de comportamento, antes de qualquer plano ou código.
argument-hint: "<descrição da funcionalidade> | <NNN para revisar>"
---

# sdd-spec — Especificar uma funcionalidade

## Objetivo

Registrar **o quê** e **por quê** de uma funcionalidade, de forma verificável, antes de decidir **como**.
A spec não fala de arquivos nem de componentes; isso fica no `plan.md`.

## Quando usar

- Funcionalidade nova ou mudança de comportamento visível para clientes, prestadores ou administradores.
- Não usar para correções pequenas, ajustes de texto ou refatorações internas.

## Entrada

`$ARGUMENTS`: a descrição da funcionalidade ou o número de uma spec existente para revisar.

## Processo

1. Leia a seção de produto do `CLAUDE.md` e o índice `docs/specs/README.md`. Verifique se já existe
   spec para o assunto; se existir, atualize-a em vez de criar outra.
2. Analise o que já existe no código relacionado (páginas, serviços, interfaces), só o suficiente para
   descrever o contexto com fidelidade. Não presuma dados que o modelo não tem.
3. Escolha o próximo número livre (`NNN`, três dígitos) e um nome curto em kebab-case, em português.
4. Copie `docs/specs/_templates/spec.md` para `docs/specs/NNN-nome/spec.md` e preencha:
   - requisitos numerados (`RF-`, `RNF-`, `RN-`) e critérios de aceitação (`CA-`) no formato
     Dado/Quando/Então;
   - "Fora do escopo" explícito;
   - dúvidas que mudam o resultado em "Questões em aberto".
5. Status `Rascunho`; datas no formato AAAA-MM-DD.
6. Adicione a linha no índice `docs/specs/README.md`.
7. Apresente ao usuário um resumo (objetivo, requisitos principais, fora do escopo) e as questões em
   aberto. **Pare aqui**: o plano só começa depois das respostas ou da aprovação.

## Restrições

- Não escreva código nem `plan.md` nesta etapa.
- Não invente requisitos que o usuário não pediu: sugestões vão em "Questões em aberto".
- Respeite as regras de negócio já existentes (ver `.claude/rules/`), como a de não expor documentos
  no perfil público.

## Critérios de qualidade

- Todo RF tem ao menos um CA que o verifica.
- Os CAs podem virar testes automatizados ou verificações objetivas.
- Um leitor sem contexto entende o problema e o limite do escopo.

## Exemplo

Pedido: "quero que o cliente salve profissionais favoritos". Resultado: `docs/specs/002-favoritos/spec.md`
(já existe no projeto como referência).
