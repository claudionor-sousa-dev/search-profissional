# CLAUDE.md

# Projeto: Marketplace de Prestadores de Serviços

> Este arquivo é carregado automaticamente pelo Claude Code em toda sessão. Ele traz o contexto do
> produto e o fluxo de trabalho. As regras técnicas contínuas ficam em [.claude/rules/](.claude/rules/)
> (também carregadas automaticamente), os procedimentos em [.claude/skills/](.claude/skills/) e as
> especificações das funcionalidades em [docs/specs/](docs/specs/).
> Guia completo do ambiente com IA: [docs/ai/README.md](docs/ai/README.md).

## 1. Visão geral

O projeto consiste em uma plataforma web que conecta pessoas que precisam contratar serviços a profissionais autônomos e empresas que oferecem esses serviços.

O objetivo é permitir que qualquer prestador possa criar uma conta, cadastrar seus serviços e divulgar seu trabalho dentro da plataforma.

Os clientes poderão pesquisar serviços, encontrar profissionais, visualizar seus perfis e entrar em contato diretamente com eles.

A plataforma funcionará como um marketplace de divulgação e conexão entre clientes e prestadores.

## 2. Tecnologias

### Frontend
- React 19 (componentes funcionais) com React Router 7
- TypeScript
- Vite 8
- SCSS (CSS Modules: `*.module.scss`)

### Qualidade
- Vitest + Testing Library + jsdom (`npm run test`)
- oxlint (`npm run lint`)
- `tsc -b` (executado no `npm run build`)

### Backend e banco de dados
O backend e o banco de dados serão definidos posteriormente. Até lá, os serviços em `src/services/`
usam uma base simulada no `localStorage` (`src/services/mocks/`). Os serviços são a fronteira que
será trocada por chamadas à API. Ver [.claude/rules/services-and-mocks.md](.claude/rules/services-and-mocks.md).

### Orientações
- Utilizar TypeScript em todo o desenvolvimento.
- Priorizar componentes reutilizáveis.
- Manter separação entre componentes, páginas, serviços e modelos.
- Seguir os padrões já existentes no projeto.
- Antes de instalar novas dependências, avaliar se realmente são necessárias.

## 3. Tipos de usuários

Inicialmente teremos dois tipos principais de usuários:

### Cliente
Pessoa que acessa a plataforma para encontrar profissionais e contratar serviços.

Funcionalidades:
- Pesquisar serviços.
- Visualizar profissionais cadastrados.
- Filtrar profissionais por localização e categoria.
- Visualizar o perfil do profissional.
- Consultar fotos dos trabalhos realizados.
- Entrar em contato com o profissional pelo WhatsApp.

### Prestador de serviços
Profissional autônomo ou empresa que deseja divulgar seus serviços.

Funcionalidades:
- Criar uma conta.
- Realizar login.
- Cadastrar e editar seu perfil.
- Cadastrar serviços oferecidos.
- Informar cidade e região de atendimento.
- Adicionar descrição dos serviços.
- Adicionar fotos dos trabalhos realizados.
- Informar telefone e WhatsApp.
- Ativar ou desativar seu perfil.

### Administrador
Equipe da plataforma (já implementado em `src/pages/AdminPanel/`). Gerencia prestadores, assinaturas,
categorias, usuários e configurações. As permissões por perfil ficam em `src/config/permissions.ts`.

## 4. Funcionalidades principais

### 4.1 Página inicial

A página inicial deverá apresentar:

- Nome e identidade visual da plataforma.
- Barra de pesquisa em destaque.
- Categorias de serviços.
- Profissionais em destaque.
- Botão para acesso à área do prestador.
- Layout moderno, intuitivo e responsivo.

A pesquisa deverá permitir que o usuário encontre profissionais pelo nome do serviço desejado.

Exemplos:
- Montador de portão.
- Eletricista.
- Encanador.
- Pedreiro.
- Pintor.
- Jardineiro.
- Mecânico.
- Técnico de ar-condicionado.

### 4.2 Pesquisa de profissionais

A pesquisa deverá apresentar os profissionais que correspondem ao serviço procurado.

Cada resultado deverá apresentar:
- Foto ou logotipo.
- Nome do profissional ou empresa.
- Especialidade.
- Localização.
- Descrição resumida.
- Botão para visualizar perfil.

Deverá ser possível filtrar os resultados por categoria e localização.

### 4.3 Perfil público do profissional

Cada prestador deverá possuir uma página pública com:

- Nome ou nome comercial.
- Foto de perfil ou logotipo.
- Descrição profissional.
- Categorias e serviços oferecidos.
- Cidade e região de atendimento.
- Telefone e WhatsApp.
- Galeria de trabalhos realizados.

Deverá existir um botão de contato pelo WhatsApp.

### 4.4 Área do prestador

O prestador deverá possuir um painel administrativo para gerenciar suas informações.

O painel deverá permitir:
- Visualizar informações do perfil.
- Editar dados cadastrais.
- Gerenciar serviços.
- Gerenciar fotos.
- Alterar informações de contato.
- Ativar ou desativar o perfil.

### 4.5 Autenticação

A plataforma deverá possuir:
- Cadastro de prestadores.
- Login.
- Logout.
- Controle de acesso às funcionalidades administrativas.

A implementação definitiva da autenticação deverá aguardar a definição do backend. Hoje existe uma
autenticação **simulada** (sessão no navegador, senhas com hash na base fictícia e contas de demonstração
em `src/config/demoAccounts.ts`). Ela serve só para demonstrar os fluxos e os níveis de acesso.

### 4.6 Situação atual das funcionalidades

Já implementado (além dos itens 4.1 a 4.5): painel administrativo, assinatura com período gratuito,
assistente virtual, avaliações e comentários, solicitação de orçamento, disponibilidade e filtros de
busca relacionados, painel de desempenho do prestador, perfil verificado (spec 001), favoritos
(spec 002), filtros avançados e ordenação da busca (spec 003).

Não há specs pendentes. Ver o índice em
[docs/specs/README.md](docs/specs/README.md).

## 5. Diretrizes de interface

A interface deverá transmitir:
- Confiança.
- Simplicidade.
- Profissionalismo.
- Facilidade de utilização.

O design deverá ser moderno e intuitivo.

Priorizar:
- Boa experiência de navegação.
- Pesquisa fácil e acessível.
- Cards de profissionais bem organizados.
- Formulários simples.
- Boa visualização em dispositivos móveis.

## 6. Comandos

```bash
npm run dev            # servidor de desenvolvimento
npm run lint           # oxlint
npm run test           # todos os testes (Vitest)
npm run test -- Nome   # filtra pelo nome do arquivo (prefira o nome ao caminho da pasta)
npm run test:coverage  # cobertura em ./coverage
npm run build          # tsc -b + build do Vite
```

Antes de considerar uma tarefa concluída: `npm run lint`, `npm run test` e `npm run build` sem erros.

## 7. Diretrizes para o Claude Code

Antes de implementar qualquer funcionalidade:

1. Analisar a estrutura atual do projeto.
2. Verificar as dependências instaladas.
3. Entender os componentes e padrões já existentes.
4. Apresentar uma breve explicação da abordagem quando a tarefa envolver decisões arquiteturais.

Durante o desenvolvimento:

- Não recriar o projeto.
- Não alterar configurações existentes sem necessidade.
- Não realizar refatorações fora do escopo solicitado.
- Não instalar dependências sem necessidade real e sem aprovação do usuário.
- Não fazer commit, push ou merge sem pedido explícito do usuário.
- Responder ao usuário em português.

### 7.1 Fluxo de desenvolvimento (Spec-Driven Development)

Funcionalidades novas ou mudanças de comportamento seguem o fluxo SDD, com os artefatos em
`docs/specs/NNN-nome/`:

1. **Entender** a solicitação e tirar dúvidas que mudem o resultado.
2. **Analisar** o contexto existente (código, specs anteriores, regras).
3. **Especificar** → `spec.md` (skill `sdd-spec`).
4. **Planejar** → `plan.md` (skill `sdd-plan`).
5. **Dividir** → `tasks.md` (skill `sdd-tasks`).
6. **Aguardar aprovação** do usuário antes de implementar (spec + plano).
7. **Implementar** uma tarefa por vez (skill `sdd-implement`).
8. **Validar**: lint, testes e build.
9. **Atualizar** o status das tarefas, a spec e o índice `docs/specs/README.md`.

Correções pequenas, ajustes de texto e dúvidas não precisam de spec. Na dúvida, pergunte.
Quando o usuário pedir várias funcionalidades, implemente uma por vez e confirme antes de seguir.

### 7.2 Onde está cada instrução

| Assunto | Arquivo |
| --- | --- |
| Estrutura de pastas e nomenclatura | [.claude/rules/project-structure.md](.claude/rules/project-structure.md) |
| Padrões de código, erros e estados | [.claude/rules/code-standards.md](.claude/rules/code-standards.md) |
| Componentes, páginas e SCSS | [.claude/rules/components-and-styles.md](.claude/rules/components-and-styles.md) |
| Serviços e base simulada | [.claude/rules/services-and-mocks.md](.claude/rules/services-and-mocks.md) |
| Testes | [.claude/rules/testing.md](.claude/rules/testing.md) |
| Segurança e dados pessoais | [.claude/rules/security.md](.claude/rules/security.md) |
| Procedimentos (skills) | [.claude/skills/](.claude/skills/) |
| Revisores independentes (agents) | [.claude/agents/](.claude/agents/) |
| Templates SDD | [docs/specs/_templates/](docs/specs/_templates/) |
