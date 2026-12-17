# Tasks: Spec 001 — Autenticação e Controle de Acesso (RBAC)

**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## Fase 1 — Fundação de Domínio e Infraestrutura (Backend DDD)
- [x] T001 Definir `AuthenticatedUser` e contrato `PasswordHasher` em `backend/src/modules/auth/domain/auth.types.ts`
- [x] T002 Implementar `BcryptPasswordHasher` e `JwtStrategy` em `backend/src/modules/auth/infrastructure/`
- [x] T003 Implementar `JwtAuthGuard`, `RolesGuard`, `@Roles()` e `@CurrentUser()` em `backend/src/modules/auth/presentation/auth.guards.ts`
- [x] T004 Implementar `LoginUseCase` e `AuthController` (`POST /api/auth/login`, `GET /api/auth/me`)

## Fase 2 — Fundação de UI (shadcn/ui + tailwind-variants)
- [x] T005 Atualizar `.specify/memory/constitution.md` exigindo `shadcn/ui` (Radix + Calendar/Popover/Select) e `tv` (`tailwind-variants`)
- [x] T006 Instalar `tailwind-variants`, primitivos `@radix-ui/*` (`select`, `popover`, `label`, `slot`) e `react-day-picker` + `date-fns`
- [x] T007 Refatorar todos os componentes base em `frontend/src/components/ui/` para usar `tv` (`tailwind-variants`) e primitivos `shadcn/ui`
- [x] T008 Refatorar `LoginPage`, `MembersPage`, `CreateMemberForm`, `PdmPage` e `CreatePdmGoalForm` removendo controles nativos (`<select>`, `<input type="date">`) em favor dos componentes flutuantes do `shadcn/ui`

## Fase 3 — Evoluções da Spec 001 (Próximo Ciclo)
- [ ] T009 Implementar endpoint `PATCH /api/auth/password` (`ChangePasswordUseCase`) para troca de senha do usuário autenticado
- [ ] T010 Criar modal de alteração de senha no header usando `Dialog` do `shadcn/ui`
- [ ] T011 Adicionar testes automatizados (unitários e e2e) cobrindo login, token expirado e matriz RBAC (`ADMIN`, `GESTOR`, `MEMBRO`)
