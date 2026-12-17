# Criadores #21078 — Plataforma Interna

Plataforma web oficial da equipe **Criadores #21078**, projetada com **NestJS + DDD (Domain-Driven Design)** guiado por especificações do **Spec-Kit (`specify`)**, banco de dados **PostgreSQL no Neon**, hospedagem no **Render** e interface moderna em **React + TypeScript + Tailwind CSS + shadcn/ui** nas cores oficiais da equipe (**Verde e Preto**).

---

## Arquitetura e Stack Tecnológica

| Camada | Tecnologia | Observações |
| :--- | :--- | :--- |
| **Especificação & DDD** | **Spec-Kit (`specify`)** | Constituição e specs em `.specify/memory/constitution.md` e `.specify/specs/*` |
| **Backend** | **NestJS** + **TypeScript** | Arquitetura **DDD** (`domain`, `application`, `infrastructure`, `presentation`) |
| **Banco de Dados** | **PostgreSQL** (**Neon**) | Prisma ORM configurado com `DATABASE_POOLING` (pooled) e `DATABASE_UNPOOLING` (migrations) |
| **Hospedagem** | **Render** | Blueprint pronto em `render.yaml` (Web Service para API + Static Site para Web) |
| **Frontend** | **React 19** + **Vite** + **TypeScript** | **Tailwind CSS**, componentes **shadcn/ui**, **React Hook Form** + **Zod** |
| **Identidade Visual** | **Verde, Preto & Rosa** | Tema escuro de alto contraste (`#09090B` / `#22C55E` / `#EC4899`) |

---

## Hierarquia de Acesso (RBAC)

```text
ADMIN ──▶ GESTOR ──▶ MEMBRO
```

- **ADMIN:** Controle total. **Único papel** que visualiza a tela de **Gestão de Membros** (`/membros`) e pode cadastrar novos membros, alterar papéis e ativar/desativar contas. Também gerencia o PDM.
- **GESTOR:** Acompanha e cria metas no módulo **PDM** para os membros da equipe. Não visualiza nem acessa a tela ou endpoints administrativos de cadastro de membros.
- **MEMBRO:** Visualiza e atualiza o progresso das suas próprias metas no módulo **PDM**.

---

## Especificações Spec-Kit (`specify`)

Cada módulo maior da plataforma possui sua própria especificação formal em `.specify/specs/`:

- [Constituição do Projeto](.specify/memory/constitution.md)
- [Spec 001 — Autenticação e Controle de Acesso (RBAC)](.specify/specs/001-autenticacao-rbac/spec.md)
- [Spec 002 — Gestão e Cadastro de Membros (Exclusivo ADMIN)](.specify/specs/002-gestao-membros/spec.md)
- [Spec 003 — PDM (Projeto de Desenvolvimento dos Membros)](.specify/specs/003-pdm/spec.md)

---

## Estrutura do Repositório

```text
criadores-site/
├── .specify/                     # Spec-Kit (Specify) — Constituição e Specs por módulo
│   ├── memory/constitution.md
│   └── specs/
│       ├── 001-autenticacao-rbac/spec.md
│       ├── 002-gestao-membros/spec.md
│       └── 003-pdm/spec.md
├── backend/                      # API NestJS com DDD + Prisma (PostgreSQL / Neon)
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── src/
│       ├── shared/               # Infra compartilhada (PrismaService, DomainException)
│       └── modules/
│           ├── auth/             # domain / application / infrastructure / presentation
│           ├── members/          # domain / application / infrastructure / presentation
│           └── pdm/              # domain / application / infrastructure / presentation
├── frontend/                     # React + Vite + TypeScript + Tailwind + shadcn/ui
│   └── src/
│       ├── components/ui/        # Componentes base no padrão shadcn/ui
│       ├── contexts/             # AuthContext
│       ├── features/             # Módulos (auth, members, pdm)
│       ├── services/             # Camada de serviços HTTP isolada
│       └── types/                # Contratos TypeScript compartilhados
├── render.yaml                   # Blueprint de deploy no Render
└── README.md
```

---

## Configuração do Banco PostgreSQL no Neon

1. Crie um projeto gratuito em [neon.tech](https://neon.tech).
2. Copie as duas connection strings do painel do Neon:
   - **Pooled connection** (`-pooler`) → `DATABASE_POOLING`
   - **Direct / Unpooled connection** → `DATABASE_UNPOOLING`
3. Crie o arquivo `backend/.env` baseado em `backend/.env.example`:

```env
DATABASE_POOLING="postgresql://USER:PASSWORD@ep-xxxx-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
DATABASE_UNPOOLING="postgresql://USER:PASSWORD@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
JWT_SECRET="troque-por-um-segredo-forte-em-producao"
JWT_EXPIRES_IN="1d"
PORT=3000
CORS_ORIGIN="http://localhost:5173"

# Seed do primeiro ADMIN
SEED_ADMIN_NAME="Admin Criadores"
SEED_ADMIN_EMAIL="admin@criadores21078.com"
SEED_ADMIN_PASSWORD="Admin@21078"
```

---

## Como Rodar Localmente

### 1. Backend (NestJS + Prisma + Neon)
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run start:dev
```
A API estará disponível em `http://localhost:3000/api`.

### 2. Frontend (React + Vite + Tailwind + shadcn/ui)
Crie `frontend/.env` baseado em `frontend/.env.example`:
```env
VITE_API_URL="http://localhost:3000/api"
```

E rode:
```bash
cd frontend
npm install
npm run dev
```
O site estará disponível em `http://localhost:5173`.

### Credenciais iniciais (após rodar o seed)
- **E-mail:** `admin@criadores21078.com`
- **Senha:** `Admin@21078`
- **Papel:** `ADMIN` (com acesso ao menu **Membros** para cadastrar gestores e membros)

---

## Deploy no Render

O arquivo [`render.yaml`](./render.yaml) na raiz já configura os dois serviços no **Render**:
1. **criadores-21078-api** (Web Service Node/NestJS) — executa `npm ci && npx prisma generate && npm run build`, inicia com `npx prisma db push && npm run start:prod`.
2. **criadores-21078-web** (Static Site Vite/React) — executa `npm ci && npm run build` e publica `dist/` com rewrite de SPA para `index.html`.

No painel do Render:
1. Conecte este repositório via **New → Blueprint**.
2. Preencha as variáveis secretas (`DATABASE_POOLING`, `DATABASE_UNPOOLING`, `JWT_SECRET`, `CORS_ORIGIN` e `VITE_API_URL`).
3. Após o primeiro deploy da API, rode `npm run prisma:seed` no Shell do serviço backend (ou habilite o seed inicial) para criar o primeiro `ADMIN`.
