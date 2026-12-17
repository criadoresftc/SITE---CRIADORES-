# Implementation Plan: Spec 001 — Autenticação e Controle de Acesso (RBAC)

**Branch**: `001-autenticacao-rbac` | **Spec**: [spec.md](./spec.md)
**Constituição**: [constitution.md](../../memory/constitution.md)

## Resumo Técnico
Consolidar o módulo de Autenticação & RBAC (`ADMIN -> GESTOR -> MEMBRO`) seguindo DDD rigoroso no backend NestJS (`domain`, `application`, `infrastructure`, `presentation`) e interface 100% construída com **shadcn/ui** (Radix UI) + **`tv` (`tailwind-variants`)** + **React Hook Form + Zod** no frontend.

## Arquitetura por Camada (DDD)

### Backend (`backend/src/modules/auth`)
- **Domain:** `AuthenticatedUser`, contrato `PasswordHasher` (`PASSWORD_HASHER`).
- **Application:**
  - `LoginUseCase`: normaliza e-mail, valida membro ativo, compara senha via `PasswordHasher` e assina JWT.
  - `ChangePasswordUseCase` *(evolução)*: permite ao usuário autenticado atualizar sua própria senha validando a senha atual.
- **Infrastructure:** `BcryptPasswordHasher`, `JwtStrategy` (revalida existência e status `isActive` no PostgreSQL/Neon a cada requisição).
- **Presentation:** `AuthController` (`POST /api/auth/login`, `GET /api/auth/me`, `PATCH /api/auth/password`), `JwtAuthGuard`, `RolesGuard`, `@Roles()`, `@CurrentUser()`.

### Frontend (`frontend/src/features/auth`)
- `LoginPage.tsx`: formulário validado com `React Hook Form` + `Zod`, usando exclusivamente componentes `shadcn/ui` (`Card`, `Input`, `Label`, `Button`, `Alert`) estilizados com `tv` (`tailwind-variants`).
- `AuthContext.tsx`: hidratação segura via `/auth/me`, limpeza automática de token inválido, helpers tipados `isAdmin` e `isManagerOrAdmin`.
- `RouteGuards.tsx`: `RequireAuth` e `RequireRole` bloqueando rotas restritas no cliente em conjunto com `RolesGuard` no backend.

## Verificação e Segurança
- Zero uso de `any` (`tsc --noEmit` estrito no backend e frontend).
- Normalização de `CORS_ORIGIN` e `VITE_API_URL` para compatibilidade local + Render.
- Testes de regressão de autenticação e autorização por papel (`401` sem token, `403` papel insuficiente, `200` papel autorizado).
