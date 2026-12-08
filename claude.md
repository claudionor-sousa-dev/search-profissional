# CLAUDE.md

# Projeto: Marketplace de Prestadores de Serviços

## 1. Visão geral

O projeto consiste em uma plataforma web que conecta pessoas que precisam contratar serviços a profissionais autônomos e empresas que oferecem esses serviços.

O objetivo é permitir que qualquer prestador possa criar uma conta, cadastrar seus serviços e divulgar seu trabalho dentro da plataforma.

Os clientes poderão pesquisar serviços, encontrar profissionais, visualizar seus perfis e entrar em contato diretamente com eles.

A plataforma funcionará como um marketplace de divulgação e conexão entre clientes e prestadores.

## 2. Tecnologias

### Frontend
- React
- TypeScript
- Vite

### Orientações
- Utilizar TypeScript em todo o desenvolvimento.
- Priorizar componentes reutilizáveis.
- Manter separação entre componentes, páginas, serviços e modelos.
- Seguir os padrões já existentes no projeto.
- Antes de instalar novas dependências, avaliar se realmente são necessárias.

O backend e o banco de dados serão definidos posteriormente.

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

A implementação da autenticação deverá aguardar a definição do backend.

### 5. Organização do código

Organizar o projeto de maneira clara, modular e escalável, priorizando a separação de responsabilidades.

### 5.1 Estrutura de diretórios

Utilizar a seguinte organização como padrão:

```text
src/
  assets/
  components/
  pages/
  interfaces/
  services/
  hooks/
  utils/
  routes/
```

Adaptar a estrutura conforme a necessidade do projeto, sem criar pastas desnecessárias.

### 5.2 Componentes

Cada componente deverá possuir sua própria pasta, contendo seus respectivos arquivos.

Não agrupar vários componentes em arquivos ou pastas genéricas.

Exemplo:

```text
components/
  Header/
    Header.tsx
    Header.scss
    index.ts

  SearchBar/
    SearchBar.tsx
    SearchBar.scss
    index.ts

  ProfessionalCard/
    ProfessionalCard.tsx
    ProfessionalCard.scss
    index.ts
```

Regras:
- Um componente principal por pasta.
- Separar a implementação dos estilos.
- Utilizar SCSS para estilização, seguindo o padrão do projeto.
- Utilizar `index.ts` para centralizar as exportações.
- Evitar componentes muito grandes ou com múltiplas responsabilidades.

### 5.3 Páginas

Cada página também deverá possuir sua própria pasta e arquivos separados.

Exemplo:

```text
pages/
  Home/
    Home.tsx
    Home.scss
    index.ts

  Search/
    Search.tsx
    Search.scss
    index.ts

  ProfessionalProfile/
    ProfessionalProfile.tsx
    ProfessionalProfile.scss
    index.ts
```

### 5.4 Interfaces e tipagens

Utilizar a pasta `interfaces` em vez de `types` para organizar os contratos e estruturas de dados da aplicação.

Exemplo:

```text
interfaces/
  ProfessionalInterface.ts
  ServiceInterface.ts
  CategoryInterface.ts
```

Utilizar:
- `interface` para contratos e modelos de dados quando apropriado.
- `type` para unions, intersections, aliases e tipagens auxiliares quando necessário.

Evitar misturar interfaces de diferentes domínios em arquivos genéricos.

### 5.5 Serviços, hooks e utilitários

- `services/`: comunicação com APIs e serviços externos.
- `hooks/`: hooks personalizados do React.
- `utils/`: funções auxiliares reutilizáveis.
- `routes/`: configuração e organização das rotas.
- `assets/`: imagens, ícones e outros recursos estáticos.

### 5.6 Regras obrigatórias de organização

- Manter cada componente e página em sua própria pasta.
- Separar arquivos de implementação, estilos e exportações.
- Não criar arquivos gigantes concentrando várias funcionalidades.
- Manter nomes claros e consistentes.
- Atualizar os imports quando arquivos forem reorganizados.
- Priorizar componentes reutilizáveis.
- Evitar duplicação de código.
- Não criar abstrações ou estruturas desnecessariamente complexas.

Essa estrutura deverá ser seguida em todas as novas implementações e alterações do projeto.

## 6. Padrões de desenvolvimento

- Utilizar componentes funcionais do React.
- Utilizar TypeScript com tipagem explícita quando necessário.
- Evitar utilizar `any`.
- Priorizar componentes pequenos e reutilizáveis.
- Evitar duplicação de código.
- Manter separação de responsabilidades.
- Utilizar nomes claros e descritivos.
- Tratar estados de carregamento, erros e ausência de resultados.
- Garantir responsividade para desktop e dispositivos móveis.
- Considerar acessibilidade durante o desenvolvimento.

## 7. Diretrizes de interface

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

## 8. Diretrizes para o Claude Code

Antes de implementar qualquer funcionalidade:

1. Analisar a estrutura atual do projeto.
2. Verificar as dependências instaladas.
3. Entender os componentes e padrões já existentes.
4. Apresentar uma breve explicação da abordagem quando a tarefa envolver decisões arquiteturais.

Durante o desenvolvimento:

- Não recriar o projeto.
- Não alterar configurações existentes sem necessidade.
- Não realizar refatorações fora do escopo solicitado.
- Não instalar dependências sem