---
name: mock-services
description: Cria ou altera serviços de dados e a base simulada (localStorage) que substitui o backend, como interfaces, seeds, versão da base, autorização e validação. Use ao adicionar ou mudar dados, regras de negócio ou permissões, e ao preparar a troca pelos endpoints reais.
---

# mock-services — Serviços e base simulada

## Objetivo

Adicionar dados e regras de negócio mantendo os serviços prontos para virar chamadas HTTP, com a mesma
autorização e validação que o backend terá.

## Quando usar

- Novo domínio de dados (ex.: favoritos, verificação), novo campo em `ProviderAccount`, nova regra ou
  permissão.
- Fazem o papel de backend, API e banco de dados enquanto eles não existem.

## Contexto necessário

- Regras: `.claude/rules/services-and-mocks.md` e `security.md`.
- Base: `src/services/mocks/database.ts` (`MockDatabase`, `DATABASE_VERSION`, `readDatabase`,
  `writeDatabase`, `resetDatabase`).
- Autorização: `src/services/mocks/authorization.ts`. Permissões: `src/config/permissions.ts`.
- Exemplos completos: `quoteRequestService.ts` (envio público com revalidação e leitura privada),
  `performanceService.ts` (registro silencioso e relatório), `providerAccountService.ts` (campos editáveis).

## Processo: novo domínio de dados

1. **Contrato**: `src/interfaces/<Dominio>Interface.ts`.
2. **Opções e limites** (se houver formulário): `src/config/<dominio>Options.ts`; validação pura em
   `src/utils/<dominio>Validation.ts`.
3. **Base simulada**:
   - campo novo na `MockDatabase` e no `isMockDatabase`;
   - `DATABASE_VERSION` + 1 (atualize o comentário);
   - seed em `src/services/mocks/<dominio>.ts` (determinístico, relativo a `now`, dados fictícios),
     chamado em `createSeedDatabase` (`seed.ts`);
   - cascata em `adminProviderService.deleteProvider`, se o dado pertence a um prestador.
4. **Serviço** `src/services/<dominio>Service.ts`:
   - cada função pública usa `simulateRequest(() => …, ms)`;
   - leitura ou escrita privada chama `requireOwnProvider()` ou `requireUser('permissao')`;
   - escrita só por `writeDatabase`, que é atômica;
   - entradas públicas são revalidadas no serviço;
   - erros saem como `ServiceError` com mensagem em português.
5. **Testes** do serviço (skill `testing`): caminho feliz, validação, autorização (sem login e com
   outro perfil) e efeito na base.

## Processo: novo campo editável no prestador

1. Adicione o campo em `ProviderAccount` (e em `Professional`/`toProfessional`, se for público).
2. Inclua o campo em `SELF_EDITABLE_FIELDS` e/ou `ADMIN_EDITABLE_FIELDS`. **Sem isso, o valor é
   descartado ao salvar, sem erro.**
3. Valide em `validatePatch` (`services/mocks/providerRepository.ts`).
4. Valor padrão em `registrationService` (novos cadastros) e no seed.

## Restrições

- Telas nunca importam `services/mocks/`.
- Não guardar senhas em texto, documentos no perfil público nem dados pessoais reais nos seeds.
- Não quebrar assinaturas de serviços existentes sem atualizar todos os usos e testes.

## Critérios de qualidade

- O serviço funciona igual quando chamado sem a interface (como uma API).
- Os testes cobrem a autorização negada.
- A base antiga no navegador é recriada sem erro (versão incrementada).

## Preparação para o backend

Ao trocar por API, cada função de serviço vira uma requisição com a mesma assinatura. Os pontos marcados
com `requireUser`/`requireOwnProvider` indicam onde o backend deve autorizar. As validações em
`utils/*Validation.ts` devem ser replicadas no servidor.
