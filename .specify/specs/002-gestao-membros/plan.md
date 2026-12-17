# Implementation Plan: Spec 002 — Gestão e Cadastro de Membros

**Feature Dir**: `.specify/specs/002-gestao-membros` | **Spec**: [spec.md](./spec.md)
**Constituição**: [constitution.md](../../memory/constitution.md)

## Technical Context
- **Backend:** NestJS 11, DDD (`domain`, `application`, `infrastructure`, `presentation`), Prisma ORM 6 + PostgreSQL (Neon), `bcryptjs`, `class-validator`.
- **Frontend:** React 19, Vite 6, TypeScript (strict), Tailwind CSS v4, **shadcn/ui** (`Table`, `Dialog` com `backdrop-blur-md`, `Select`, `Input`, `Label`, `Badge`, `Button`, `Card`, `Alert`, `Skeleton`), **`tv` (`tailwind-variants`)**, React Hook Form + Zod.
- **Testes:** `node:test` + `node:assert/strict` via `ts-node`.

## Constitution Check
- [x] Acesso restrito exclusivamente a `ADMIN` tanto na UI (sidebar + `RequireRole`) quanto na API (`@Roles(MemberRole.ADMIN)`).
- [x] `passwordHash` nunca retornado em nenhum endpoint (`Member.toPublicView()`).
- [x] UI 100% com componentes `shadcn/ui` e variações via `tv` (`tailwind-variants`), paleta Verde, Preto e Rosa.

## Plano de Implementação
1. **Padronização Visual (Frontend):**
   - Criar `CreateMemberDialog.tsx` (`Dialog` flutuante com desfoque `backdrop-blur-md`) substituindo o formulário inline.
   - Refatorar `MembersPage.tsx` para exibir métricas resumidas, busca (nome/e-mail/área), filtro por papel e **`Table` do `shadcn/ui`** com alteração inline de papel (`Select`) e status (`Ativar`/`Desativar`).
2. **Testes Automatizados (Backend):**
   - Criar `backend/src/modules/members/members.spec.ts` cobrindo VO `Email`, `CreateMemberUseCase`, `UpdateMemberRoleUseCase` e `ToggleMemberStatusUseCase`.
