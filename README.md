# Minha Tarefa — API

## Sobre o projeto

O Minha Tarefa é uma aplicação web desenvolvida para auxiliar
estudantes na organização de suas disciplinas e atividades
acadêmicas, permitindo o gerenciamento de tarefas, prazos,
prioridades e acompanhamento das atividades.

Este repositório contém o back-end da aplicação, responsável
pelas regras de negócio, autenticação, segurança, persistência
dos dados e disponibilização dos recursos por meio de uma API REST.

O projeto é desenvolvido como atividade acadêmica do curso
de Tecnologia em Sistemas para Internet da UAPI/UESPI.

## Tecnologias utilizadas

- Node.js
- Express
- TypeScript
- Prisma ORM
- PostgreSQL
- Supabase
- JSON Web Token (JWT)
- BCrypt
- Google OAuth 2.0
- CORS
- Git e GitHub
- Postman

## Funcionalidades implementadas

### Gerenciamento de usuários

- Cadastro de usuários com nome, e-mail e senha.
- Autenticação com e-mail e senha.
- Autenticação utilizando uma conta Google.
- Validação dos dados de cadastro.
- Verificação de e-mails já cadastrados.
- Armazenamento seguro de senhas utilizando BCrypt.
- Geração de tokens JWT.
- Validação de tokens de autenticação.
- Proteção das rotas privadas.
- Identificação do usuário autenticado.

### Gerenciamento de disciplinas

- Cadastro de disciplinas.
- Listagem de disciplinas.
- Consulta de disciplina por identificador.
- Atualização de disciplinas.
- Exclusão de disciplinas.
- Registro da carga horária.
- Vinculação das disciplinas ao usuário autenticado.
- Validação de disciplinas com tarefas vinculadas.

### Gerenciamento de tarefas

- Cadastro de tarefas.
- Listagem de tarefas.
- Consulta de tarefa por identificador.
- Atualização de tarefas.
- Exclusão de tarefas.
- Definição de título e descrição.
- Definição da data de entrega.
- Classificação por prioridade.
- Controle do status da tarefa.
- Vinculação das tarefas às disciplinas.
- Validação da propriedade dos dados.

## Modelagem do banco de dados

O banco de dados é composto pelas seguintes entidades:

### Usuario

- id
- nome
- email
- googleId
- senha

### Disciplina

- id
- nome
- cargaHoraria
- usuarioId

### Tarefa

- id
- titulo
- descricao
- dataEntrega
- prioridade
- status
- disciplinaId

### Relacionamentos

- Um usuário pode possuir várias disciplinas.
- Uma disciplina pode possuir várias tarefas.
- Cada tarefa está vinculada a uma disciplina.

## Endpoints da API

### Autenticação

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | /auth/register | Cadastrar usuário |
| POST | /auth/login | Autenticar com e-mail e senha |
| POST | /auth/google | Autenticar com Google |

### Disciplinas

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | /disciplinas | Listar disciplinas |
| GET | /disciplinas/:id | Consultar disciplina |
| POST | /disciplinas | Cadastrar disciplina |
| PUT | /disciplinas/:id | Atualizar disciplina |
| DELETE | /disciplinas/:id | Excluir disciplina |

### Tarefas

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | /tarefas | Listar tarefas |
| GET | /tarefas/:id | Consultar tarefa |
| POST | /tarefas | Cadastrar tarefa |
| PUT | /tarefas/:id | Atualizar tarefa |
| DELETE | /tarefas/:id | Excluir tarefa |

## Segurança e autenticação

A aplicação utiliza JWT para autenticação e controle de acesso
aos recursos protegidos.

As senhas dos usuários cadastrados pelo método tradicional
são armazenadas utilizando hash BCrypt, não sendo retornadas
nas respostas da API.

As requisições destinadas às rotas privadas devem apresentar
um token válido no cabeçalho Authorization.

```http
Authorization: Bearer SEU_TOKEN
```

A API também realiza a validação da propriedade dos recursos,
impedindo que um usuário consulte, altere ou exclua disciplinas
e tarefas pertencentes a outros usuários.

## Códigos de resposta HTTP

| Código | Descrição |
|--------|-----------|
| 200 | Operação realizada com sucesso |
| 201 | Recurso criado com sucesso |
| 400 | Dados inválidos |
| 401 | Falha de autenticação |
| 404 | Recurso não encontrado |
| 409 | Conflito de dados |
| 500 | Erro interno do servidor |

## Pré-requisitos

- Node.js
- npm
- Git
- Banco de dados PostgreSQL
- Credenciais de autenticação do Google

## Instalação e execução

### 1. Clonar o repositório

```bash
git clone https://github.com/dani-melo/minha-tarefa-api.git
```

### 2. Acessar o diretório

```bash
cd minha-tarefa-api
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Configurar as variáveis de ambiente

Criar um arquivo .env na raiz do projeto e configurar
as variáveis necessárias para:

- Conexão com o banco de dados PostgreSQL.
- Chave secreta utilizada na geração dos tokens JWT.
- Identificação do cliente Google OAuth.
- Configurações adicionais do ambiente.

As credenciais devem ser configuradas de acordo com
os serviços utilizados e não devem ser publicadas no GitHub.

### 5. Configurar o Prisma

```bash
npx prisma generate
npx prisma migrate deploy
```

### 6. Executar a aplicação

```bash
npm run dev
```

A API estará disponível localmente em:

http://localhost:3000

## Testes e validação

Durante o desenvolvimento foram realizados testes utilizando
o Postman, contemplando operações de cadastro, consulta,
atualização, exclusão e autenticação.

Também foram realizadas verificações relacionadas ao
armazenamento seguro de senhas, controle de acesso e
isolamento dos dados por usuário.

Para verificar a compilação TypeScript:

```bash
npx tsc --noEmit
```

## Status do projeto

### Entrega 4

- [x] Configuração do banco de dados.
- [x] Implementação dos endpoints REST.
- [x] Gerenciamento de disciplinas.
- [x] Gerenciamento de tarefas.
- [x] Configuração do CORS.
- [x] Autenticação pelo Google.
- [x] Cadastro e login com e-mail e senha.
- [x] Criptografia de senhas com hash BCrypt.
- [x] Autenticação com JWT.
- [x] Proteção das rotas privadas.
- [x] Isolamento dos dados por usuário.
- [x] Integração com o front-end.
- [x] Validação da compilação TypeScript.
- [ ] Conclusão dos testes complementares.

### Próximas etapas — Entrega 5

- [ ] Implementação da recuperação de senha.
- [ ] Revisão de segurança.
- [ ] Revisão das dependências.
- [ ] Testes finais de integração.
- [ ] Configuração do ambiente de produção.
- [ ] Publicação da API no Render.
- [ ] Atualização da documentação final.

## Repositório do front-end

https://github.com/dani-melo/minha-tarefa-ui

## Desenvolvedoras

- Daniele Rocha Melo
- Edilane

## Instituição

Universidade Estadual do Piauí — UESPI

Universidade Aberta do Piauí — UAPI

Curso: Tecnologia em Sistemas para Internet

## Finalidade

Projeto desenvolvido para fins acadêmicos.
