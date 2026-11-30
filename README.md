# Operação Nuvem Literária — LendoMais 📚☁️

Deploy da plataforma **LendoMais** (catálogo de livros) usando **Docker → Docker Hub → Render**.

| Camada | Tecnologia | Imagem Docker |
|---|---|---|
| Frontend | React + Vite, servido por Nginx | `hgdcghsvf/lendomais-frontend` |
| Backend | Node.js + Express (Service Pattern) | `hgdcghsvf/lendomais-backend` |
| Banco | PostgreSQL (Render Postgres) | — |

## 🔗 Entregáveis

| Item | Link |
|---|---|
| Docker Hub — Frontend | https://hub.docker.com/r/hgdcghsvf/lendomais-frontend |
| Docker Hub — Backend | https://hub.docker.com/r/hgdcghsvf/lendomais-backend |
| Frontend no Render | https://lendomais-frontend-dg9p.onrender.com |
| API no Render (URL base) | https://lendomais-backend-fcg5.onrender.com/api/books |
| Repositório GitHub | https://github.com/MatheusB-dev77/lendomais-nuvem-literaria |

## 🧠 Maior desafio técnico

O maior desafio foi fazer o Frontend conversar com a API na nuvem usando uma imagem Docker já pronta. No Vite, a variável `VITE_API_URL` é "congelada" dentro do JavaScript no momento do `npm run build`; como o Render, na opção *Existing Image*, apenas executa a imagem baixada do Docker Hub, as variáveis configuradas no painel do Render nunca chegavam ao bundle e o site continuava chamando `http://localhost:3001`. A solução foi servir o React com Nginx e adicionar um script no `/docker-entrypoint.d/` que, toda vez que o container sobe, gera um arquivo `env-config.js` com o valor de `VITE_API_URL` lido do ambiente — assim a mesma imagem funciona em qualquer ambiente, sem rebuild. Junto disso precisei resolver outros detalhes: fazer o Nginx escutar na porta dinâmica `PORT` que o Render injeta (via template com `envsubst`), configurar o fallback `try_files ... /index.html` para o roteamento do React, restringir o CORS da API à URL HTTPS do frontend com a variável `CORS_ORIGIN`, e adaptar a conexão com o banco para aceitar `DATABASE_URL` com SSL, exigido pelo PostgreSQL do Render.

---

## 📁 Estrutura

```
.
├── backend/
│   ├── Dockerfile            # node:20-alpine, só deps de produção, usuário não-root
│   ├── .dockerignore
│   └── src/ (app, server, controllers, services, repositories, routes, config)
├── frontend/
│   ├── Dockerfile            # multi-stage: build com Node -> serve com Nginx
│   ├── docker/
│   │   ├── nginx.conf.template   # listen ${PORT} + fallback de SPA
│   │   └── 40-env-config.sh      # gera /env-config.js com VITE_API_URL no start
│   ├── public/env-config.js  # versão vazia para desenvolvimento
│   └── src/
├── docker-compose.yml        # ambiente local completo (db + api + front)
└── README.md
```

## 🔧 Variáveis de ambiente

**Backend**

| Variável | Exemplo | Descrição |
|---|---|---|
| `DATABASE_URL` | `postgresql://user:pass@host/books_db` | Connection string do Postgres (Render: *Internal Database URL*) |
| `DB_SSL` | `true` / `false` | SSL na conexão (padrão: ligado quando há `DATABASE_URL`) |
| `PORT` | `3001` | Porta HTTP (o Render define sozinho) |
| `CORS_ORIGIN` | `https://lendomais-frontend.onrender.com` | Origens permitidas (vírgula para várias). Vazio = todas |

Sem `DATABASE_URL`, a API usa `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (desenvolvimento local).

**Frontend**

| Variável | Exemplo | Descrição |
|---|---|---|
| `VITE_API_URL` | `https://lendomais-backend.onrender.com/api` | URL pública da API **com `/api` no final** — lida em tempo de execução |

---

## 🚀 Passo a passo do deploy

### 1. Testar localmente (opcional, recomendado)

```bash
docker compose up --build
# Front: http://localhost:8080   API: http://localhost:3001/api/books
```

### 2. Build e push das imagens para o Docker Hub

```bash
docker login

# Backend
docker build -t hgdcghsvf/lendomais-backend:latest ./backend
docker push hgdcghsvf/lendomais-backend:latest

# Frontend
docker build -t hgdcghsvf/lendomais-frontend:latest ./frontend
docker push hgdcghsvf/lendomais-frontend:latest
```

> Os repositórios são criados automaticamente como **públicos** no primeiro push (confira em hub.docker.com → Settings → Visibility).

### 3. Banco de dados no Render

1. **New → Postgres** → nome `lendomais-db`, plano **Free**, mesma região que vai usar nos serviços.
2. Depois de criado, copie a **Internal Database URL**.
3. A tabela `books` é criada automaticamente pela API no primeiro start (`initDatabase`).

### 4. Backend no Render

1. **New → Web Service → Existing Image**.
2. Image URL: `docker.io/hgdcghsvf/lendomais-backend:latest`.
3. Plano Free, mesma região do banco.
4. Environment:
   - `DATABASE_URL` = Internal Database URL do passo 3
   - `CORS_ORIGIN` = (deixe vazio por enquanto; preencha depois do passo 5)
5. Health Check Path: `/health`.
6. Teste: https://lendomais-backend-fcg5.onrender.com/api/books → deve retornar `[]`.

### 5. Frontend no Render

1. **New → Web Service → Existing Image**.
2. Image URL: `docker.io/hgdcghsvf/lendomais-frontend:latest`.
3. Environment:
   - `VITE_API_URL` = `https://SEU-BACKEND.onrender.com/api`
4. Abra https://lendomais-frontend-dg9p.onrender.com e cadastre um livro.

### 6. Fechar o CORS

Volte no backend → Environment → `CORS_ORIGIN = https://SEU-FRONTEND.onrender.com` → **Save, rebuild and deploy**.

### Atualizando uma imagem

```bash
docker build -t hgdcghsvf/lendomais-backend:latest ./backend && docker push hgdcghsvf/lendomais-backend:latest
# No Render: Manual Deploy → Deploy latest reference
```

## 🧪 Endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/books` | Lista livros |
| GET | `/api/books/:id` | Busca livro |
| POST | `/api/books` | Cria livro (`title`, `author`, `published_year`, `isbn`) |
| PUT | `/api/books/:id` | Atualiza livro |
| DELETE | `/api/books/:id` | Remove livro |
