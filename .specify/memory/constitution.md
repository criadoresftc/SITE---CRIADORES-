# Constituição do Projeto — Criadores #21078

Este documento define os princípios arquiteturais, técnicos e visuais imutáveis da plataforma **Criadores #21078**, seguindo o fluxo de desenvolvimento orientado a especificações (**Spec-Kit / Specify**).

## 1. Identidade e Propósito
- **Nome Oficial:** Criadores #21078
- **Paleta Oficial:** Verde (`#22C55E` / `#16A34A`) e Preto (`#09090B` / `#111315`) com superfícies neutras escuras de alto contraste e acessibilidade WCAG AA.
- **Hierarquia Organizacional (RBAC):**
  1. `ADMIN` — Controle total da plataforma. Único papel autorizado a visualizar a tela de Gestão de Membros e cadastrar novos membros.
  2. `GESTOR` — Acompanha e cria metas de PDM para os membros da equipe. Não tem acesso à tela ou aos endpoints de cadastro de membros.
  3. `MEMBRO` — Visualiza e atualiza o andamento das suas próprias metas no módulo PDM.

## 2. Arquitetura Backend (NestJS + DDD)
- Todo módulo de negócio (`Bounded Context`) deve ser isolado em `backend/src/modules/<modulo>/` com 4 camadas:
  - `domain/`: Entidades, Value Objects, Enums e contratos (interfaces) de Repositório. Sem dependências de framework ou ORM.
  - `application/`: Casos de Uso (`UseCases`), DTOs de entrada/saída e orquestração de regras de negócio.
  - `infrastructure/`: Implementações concretas de repositórios (Prisma/PostgreSQL), criptografia e integrações externas.
  - `presentation/`: Controllers NestJS, validação de entrada (`class-validator`), Guards e mapeamento HTTP.
- Banco de dados: **PostgreSQL** gerenciado no **Neon**.
- Hospedagem: **Render** (Web Service para API NestJS + Static Site para Frontend).

## 3. Arquitetura Frontend (React + TypeScript + shadcn/ui)
- Tipagem forte em TypeScript; uso proibido de `any`.
- Componentes pequenos, acessíveis e reutilizáveis no padrão `shadcn/ui` + `Tailwind CSS`.
- Formulários validados com `React Hook Form` + `Zod`.
- Comunicação HTTP isolada em `src/services/`.
- Tratamento explícito de estados de `loading`, `error`, `success` e `empty`.
- Proteção em profundidade: rotas e itens de menu restritos ao `ADMIN` são ocultados na UI e protegidos por Guard de rota no frontend e `RolesGuard` no backend.

## 4. Governança Spec-Kit (Specify)
- Cada módulo maior possui seu próprio diretório em `.specify/specs/<NNN-nome-modulo>/` contendo `spec.md` (requisitos funcionais, histórias de usuário, critérios de aceite e regras de domínio) e `plan.md` (plano técnico DDD).
