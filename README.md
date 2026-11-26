# Dicionário

O **Dicionário** é uma aplicação web para consultar e gerenciar sinais em Libras. O projeto possui um catálogo público de sinais aprovados e uma área autenticada para cadastro e administração.

Os novos sinais começam no estado `READY`. Apenas usuários com perfil `admin` podem alterar o estado para `APPROVED` ou `READY`, tornando o sinal visível ou oculto no catálogo público.

## Funcionalidades

- Consulta pública de sinais por nome ou ID.
- Exibição somente de sinais com estado `APPROVED`.
- Login por usuário e senha com sessão armazenada em cookie HTTP-only.
- Cadastro de sinais na área da equipe.
- Alteração de estado por administradores.
- Interface responsiva em português.

## Tecnologias

### Front-end

- React 19
- Vite 6
- JavaScript ES Modules
- CSS

### Back-end

- Node.js
- Express 5
- JSON Web Token
- SQLite por meio do módulo nativo `node:sqlite`

## Estrutura do projeto

```text
ams/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── database/
│   │   └── database.js
│   ├── modules/
│   │   ├── auth.js
│   │   ├── routes.js
│   │   └── signal.js
│   ├── app.js
│   ├── database.db
│   └── package.json
└── README.md
```

## Pré-requisitos

- Node.js 22.5 ou superior
- npm
- Um terminal que execute comandos em Windows, Linux ou macOS

O módulo `node:sqlite` é usado diretamente pelo servidor e está disponível nas versões recentes do Node.js.

## Instalação

Instale as dependências separadamente no front-end e no back-end:

```powershell
cd client
npm install

cd ..\server
npm install
```

## Executando o projeto

O servidor e o cliente devem permanecer em execução em dois terminais.

### 1. Iniciar o servidor

```powershell
cd server
node app.js
```

O back-end estará disponível em `http://localhost:3000`.

### 2. Iniciar o front-end

Em outro terminal:

```powershell
cd client
npm run dev
```

Abra o endereço informado pelo Vite, normalmente `http://localhost:5173`.

A configuração do Vite encaminha `/auth/*` e `/signal/*` para `http://localhost:3000`, permitindo que o navegador use chamadas relativas à API.

### Executar o build de produção do cliente

```powershell
cd client
npm run build
```

Os arquivos compilados são gerados em `client/dist`.

Para testar localmente o build:

```powershell
npm run preview
```

## Banco de dados

O banco SQLite fica em `server/database.db`. Ele é criado automaticamente na inicialização quando não existe.

As tabelas principais são:

### `users`

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | INTEGER | Identificador único |
| `username` | TEXT | Nome de usuário único |
| `password` | TEXT | Senha armazenada no banco |
| `role` | TEXT | Perfil do usuário, por exemplo `admin` ou `team` |

### `signals`

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | INTEGER | Identificador único |
| `name` | TEXT | Nome do sinal |
| `meaning` | TEXT | Significado |
| `example` | TEXT | Exemplo de uso |
| `example_libras` | TEXT | Exemplo em Libras |
| `gramatical_category` | TEXT | Categoria gramatical |
| `origin` | TEXT | Origem |
| `matters` | TEXT | Temas relacionados |
| `state` | TEXT | `READY` ou `APPROVED` |

> O banco incluído atualmente não possui usuários ou sinais pré-cadastrados.

Para criar um usuário inicial diretamente no banco, estando dentro da pasta `server`:

```powershell
node -e "import('./database/database.js').then(({default:db})=>{db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)').run('admin', 'alterar-senha', 'admin'); console.log('Usuário criado')})"
```

Troque o usuário, a senha e o perfil antes de executar o comando. Como este projeto mantém a senha em texto simples, não use credenciais reais ou exponha o banco em produção.

## Estados dos sinais

| Estado | Comportamento |
|---|---|
| `READY` | Sinal cadastrado e aguardando aprovação |
| `APPROVED` | Sinal visível nas consultas públicas |

Ao cadastrar um sinal pela interface ou pela API, ele é criado automaticamente com o estado `READY`.

## Perfis de acesso

| Perfil | Permissões |
|---|---|
| Público | Consultar sinais aprovados por nome ou ID |
| `team` | Efetuar login e cadastrar sinais pela interface |
| `admin` | Efetuar login, cadastrar sinais e alterar o estado dos sinais |

## API

Todas as respostas são JSON, exceto o endpoint de logout, que não possui corpo.

### Autenticação

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/auth/login` | Valida usuário e senha e cria o cookie `token` |
| `POST` | `/auth/logout` | Remove o cookie de autenticação |
| `GET` | `/auth/authenticate` | Retorna o usuário associado ao token |

Exemplo de login:

```json
POST /auth/login

{
  "username": "admin",
  "password": "alterar-senha"
}
```

### Sinais

| Método | Rota | Descrição | Proteção |
|---|---|---|---|
| `POST` | `/signal/create` | Cadastra um sinal com estado `READY` | Pública no estado atual |
| `GET` | `/signal/id/:id` | Busca um sinal pelo ID | Pública |
| `GET` | `/signal/name/:name` | Busca um sinal pelo nome exato | Pública |
| `POST` | `/signal/state/:id` | Altera o estado do sinal | Administrador |

Exemplo de cadastro:

```json
POST /signal/create

{
  "name": "Bom dia",
  "meaning": "Cumprimento usado pela manhã",
  "example": "Bom dia, como você está?",
  "example_libras": "Descrição ou referência visual do sinal",
  "gramatical_category": "Cumprimento",
  "origin": "Uso cotidiano",
  "matters": "cumprimentos, cotidiano"
}
```

Exemplo de alteração de estado:

```json
POST /signal/state/1

{
  "state": "APPROVED"
}
```

## Observações de implementação

- `server/app.js` inicia o Express na porta `3000`.
- O banco é aberto com o caminho relativo `database.db`; por isso, execute o servidor a partir da pasta `server`.
- O projeto usa cookies para autenticação. O front-end envia credenciais em todas as requisições com `credentials: "include"`.
- O segredo JWT está definido diretamente no código e deveria ser substituído por uma variável de ambiente antes de publicar a aplicação.
- A senha não é criptografada neste estado do projeto.
- Os endpoints de consulta retornam o sinal também quando ele ainda está em `READY`; o front-end filtra essa situação para esconder sinais não aprovados no catálogo público.
- O servidor não possui script `npm start` configurado; use `node app.js`.
- O script `npm test` do servidor não possui testes implementados.

## Desenvolvimento

Fora da pasta `server`, não execute o banco por um caminho relativo incorreto. Sempre mantenha o diretório de trabalho adequado:

```text
Pasta do servidor:  server/
Pasta do cliente:   client/
```
