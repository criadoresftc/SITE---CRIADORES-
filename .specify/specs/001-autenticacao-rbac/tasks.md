# Tasks: Spec 001 — Autenticação e Controle de Acesso (RBAC)

**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## Fase 1 — Fundação de Domínio e Infraestrutura (Backend DDD)
- [x] T001 Definir `AuthenticatedUser` e contrato `PasswordHasher` em `backend/src/modules/auth/domain/auth.types.ts`
- [x] T002 Implementar `BcryptPasswordHasher` e `JwtStrategy` em `backend/src/modules/auth/infrastructure/`
- [x] T003 Implementar `JwtAuthGuard`, `RolesGuard`, `@Roles()` e `@CurrentUser()` em `backend/src/modules/auth/presentation/auth.guards.ts`
- [x] T004 Implementar `LoginUseCase` e `AuthController` (`POST /api/auth/login`, `GET /api/auth/me`)

## Fase 2 — Fundação de UI (shadcn/ui + tailwind-variants)
- [x] T005 Atualizar `.specify/memory/constitution.md` exigindo `shadcn/ui` (Radix + Calendar/Popover/Select/Dialog) e `tv` (`tailwind-variants`)
- [x] T006 Instalar `tailwind-variants`, primitivos `@radix-ui/*` e `react-day-picker` + `date-fns`
- [x] T007 Refatorar todos os componentes base em `frontend/src/components/ui/` para usar `tv` (`tailwind-variants`) e primitivos `shadcn/ui`
- [x] T008 Refatorar `LoginPage`, `MembersPage`, `CreateMemberForm`, `PdiPage` e `CreatePdiGoalDialog` usando 100% componentes do `shadcn/ui`

## Fase 3 — Alteração de Senha e Testes Automatizados de Auth/RBAC
- [x] T009 [US-03] Implementar `updatePassword` em `backend/src/modules/members/domain/member.repository.ts` e `prisma-member.repository.ts`, criar `ChangePasswordUseCase` em `backend/src/modules/auth/application/change-password.use-case.ts` e expor `PATCH /api/auth/password` em `backend/src/modules/auth/presentation/auth.controller.ts`
- [x] T010 [US-03] Adicionar `authService.changePassword` em `frontend/src/services/auth.service.ts`, criar modal flutuante com blur `frontend/src/features/auth/ChangePasswordDialog.tsx` (`shadcn/ui` `Dialog` + React Hook Form + Zod) e integrá-lo na barra lateral `frontend/src/components/layout/AppShell.tsx`
- [x] T011 [QA] Criar suíte de testes automatizados `backend/src/modules/auth/auth.spec.ts` cobrindo `LoginUseCase`, `ChangePasswordUseCase` e `RolesGuard` (`ADMIN`, `GESTOR`, `MEMBRO`) e configurar `npm test` em `backend/package.json`
