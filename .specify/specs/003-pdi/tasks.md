# Tasks: Spec 003 — PDI (Plano de Desenvolvimento Individual)

**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## Fase 1 — Banco (Neon) e Domínio/API (Backend DDD)
- [x] T001 Definir enums `PdiLevel` (`INICIANTE`, `MEDIANO`, `AVANCADO`), `PdiPillar`, `PdiStatus` e tabela `pdi_goals` em `backend/prisma/schema.prisma`
- [x] T002 Implementar Entidade `PdiGoal`, enums e contrato `PdiGoalRepository` em `backend/src/modules/pdi/domain/`
- [x] T003 Implementar `PrismaPdiGoalRepository` em `backend/src/modules/pdi/infrastructure/prisma-pdi-goal.repository.ts`
- [x] T004 Implementar `ListPdiGoalsUseCase`, `ListPdiMemberOptionsUseCase`, `CreatePdiGoalUseCase`, `UpdatePdiGoalStatusUseCase` e `DeletePdiGoalUseCase` em `backend/src/modules/pdi/application/pdi.use-cases.ts`
- [x] T005 Implementar `PdiController` (`/api/pdi` e `/api/pdi/members-options`) com RBAC em `backend/src/modules/pdi/presentation/pdi.controller.ts`

## Fase 2 — Interface (`shadcn/ui` + `tailwind-variants`)
- [x] T006 Implementar cálculo de nível atual e agrupamento por membro em `frontend/src/features/pdi/pdi-helpers.ts`
- [x] T007 Implementar tabela de membros com progresso por nível em `frontend/src/features/pdi/PdiPage.tsx` (`Table` + `Select` + `Input`)
- [x] T008 Implementar janela flutuante com blur e abas por nível em `frontend/src/features/pdi/MemberPdiDetailDialog.tsx` (`Dialog` + `Tabs` + `Select`)
- [x] T009 Implementar janela flutuante com blur para cadastro de tarefas em `frontend/src/features/pdi/CreatePdiGoalDialog.tsx` (`Dialog` + `Select` + `DatePicker`/`Calendar` + React Hook Form + Zod)

## Fase 3 — Qualidade e Testes Automatizados
- [x] T010 [QA] Criar suíte `backend/src/modules/pdi/pdi.spec.ts` cobrindo entidade `PdiGoal`, criação, isolamento RBAC na listagem/atualização de status e exclusão
