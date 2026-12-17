# Implementation Plan: Spec 001 — Autenticação e Controle de Acesso (RBAC)

**Feature Dir**: `.specify/specs/001-autenticacao-rbac` | **Spec**: [spec.md](./spec.md)
**Constituição**: [constitution.md](../../memory/constitution.md)

## Technical Context
- **Backend:** NestJS 11, TypeScript (strict, sem `any`), DDD (`domain`, `application`, `infrastructure`, `presentation`), Prisma ORM 6 + PostgreSQL (Neon), Passport JWT, `bcryptjs`.
- **Frontend:** React 19, Vite 6, TypeScript (strict), Tailwind CSS v4, **shadcn/ui** (Radix UI), **`tv` (`tailwind-variants`)**, React Hook Form + Zod.
- **Testes:** `node:test` + `node:assert/strict` rodando via `ts-node` para testes unitários rápidos e sem dependências pesadas.

## Constitution Check
- [x] DDD estrito nos Bounded Contexts (`domain` sem acoplamento a Prisma/NestJS HTTP).
- [x] Hierarquia RBAC `ADMIN -> GESTOR -> MEMBRO` aplicada no frontend e backend.
- [x] Frontend 100% com componentes `shadcn/ui` (incluindo `Dialog` com `backdrop-blur-md`) e variações com `tv` (`tailwind-variants`).
- [x] Paleta oficial Verde (`#22C55E`), Preto (`#09090B`) e Rosa (`#EC4899`).

## Contratos de API (Spec 001)
- `POST /api/auth/login` — Autentica com e-mail e senha; retorna `{ accessToken, user }`.
- `GET /api/auth/me` — Retorna perfil do usuário autenticado via Bearer JWT.
- `PATCH /api/auth/password` *(T009)* — Protegido por `JwtAuthGuard`. Recebe `{ currentPassword, newPassword }`, valida a senha atual via `PasswordHasher.compare`, bloqueia nova senha igual à atual (`400 BadRequest`), gera novo hash e persiste via `MemberRepository.updatePassword`. Retorna `204 No Content`.

## Plano de Implementação (Fase 3)
1. **T009 (Backend):** Adicionar `updatePassword(id, passwordHash)` em `MemberRepository` e `PrismaMemberRepository`, criar `ChangePasswordUseCase` e expor `PATCH /api/auth/password` em `AuthController`.
2. **T010 (Frontend):** Adicionar `authService.changePassword`, criar `ChangePasswordDialog.tsx` usando `Dialog` (com desfoque), `Input`, `Label`, `Button` e `Alert` do `shadcn/ui` + React Hook Form + Zod, e adicionar o botão **"Alterar senha"** na barra lateral (`AppShell.tsx`).
3. **T011 (Testes):** Criar suíte `backend/src/modules/auth/auth.spec.ts` cobrindo `LoginUseCase`, `ChangePasswordUseCase` e `RolesGuard` (matriz `ADMIN`, `GESTOR`, `MEMBRO`) e configurar script `npm test` em `backend/package.json`.
