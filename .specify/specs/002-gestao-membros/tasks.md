# Tasks: Spec 002 — Gestão e Cadastro de Membros

**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## Fase 1 — Domínio, Aplicação e API (Backend DDD)
- [x] T001 Implementar Entidade `Member`, VO `Email`, Enum `MemberRole` e contrato `MemberRepository` em `backend/src/modules/members/domain/`
- [x] T002 Implementar `PrismaMemberRepository` em `backend/src/modules/members/infrastructure/prisma-member.repository.ts`
- [x] T003 Implementar `CreateMemberUseCase`, `ListMembersUseCase`, `UpdateMemberRoleUseCase` e `ToggleMemberStatusUseCase` em `backend/src/modules/members/application/member.use-cases.ts`
- [x] T004 Implementar `MembersController` protegido por `@Roles(MemberRole.ADMIN)` em `backend/src/modules/members/presentation/members.controller.ts`

## Fase 2 — Interface Administrativa (`shadcn/ui` + `tailwind-variants`)
- [x] T005 Proteger rota `/membros` com `RequireRole(['ADMIN'])` e ocultar item na barra lateral para não-admins
- [x] T006 [US-01] Criar janela flutuante com desfoque `frontend/src/features/members/CreateMemberDialog.tsx` (`Dialog` + `Select` + React Hook Form + Zod)
- [x] T007 [US-02] Refatorar `frontend/src/features/members/MembersPage.tsx` para usar `Table` do `shadcn/ui`, cards de resumo, busca por texto e filtro por papel

## Fase 3 — Qualidade e Testes Automatizados
- [x] T008 [QA] Criar suíte `backend/src/modules/members/members.spec.ts` cobrindo VO `Email`, `CreateMemberUseCase`, `UpdateMemberRoleUseCase` e `ToggleMemberStatusUseCase`
