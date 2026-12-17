# Implementation Plan: Spec 003 — PDI (Plano de Desenvolvimento Individual)

**Feature Dir**: `.specify/specs/003-pdi` | **Spec**: [spec.md](./spec.md)
**Constituição**: [constitution.md](../../memory/constitution.md)

## Technical Context
- **Backend:** NestJS 11, DDD (`domain`, `application`, `infrastructure`, `presentation`), Prisma ORM 6 + PostgreSQL (Neon), `class-validator`.
- **Frontend:** React 19, Vite 6, TypeScript (strict), Tailwind CSS v4, **shadcn/ui** (`Table`, `Dialog` com `backdrop-blur-md`, `Tabs`, `Select`, `Popover`, `Calendar`/DatePicker, `Input`, `Textarea`, `Badge`, `Button`, `Card`, `Alert`, `Skeleton`), **`tv` (`tailwind-variants`)**, React Hook Form + Zod.
- **Testes:** `node:test` + `node:assert/strict` via `ts-node`.

## Constitution Check
- [x] Domínio isolado (`PdiGoal`, `PdiLevel`, `PdiPillar`, `PdiStatus`, `PdiGoalRepository`) sem acoplamento ao Prisma.
- [x] Regras RBAC respeitadas (`ADMIN`/`GESTOR` gerenciam todos os membros; `MEMBRO` visualiza e atualiza apenas suas próprias tarefas).
- [x] UI 100% com componentes `shadcn/ui` e variações via `tv` (`tailwind-variants`), paleta Verde, Preto e Rosa.

## Arquitetura do Módulo
- **Tabela de Membros (`PdiPage.tsx`):** agrupa tarefas por membro via `buildMemberPdiRows`, calcula o nível atual (`INICIANTE`, `MEDIANO`, `AVANCADO`) e exibe progresso por nível e barra visual.
- **Detalhes do Membro (`MemberPdiDetailDialog.tsx`):** `Dialog` com desfoque (`backdrop-blur-md`) e `Tabs` por nível para acompanhar, atualizar status e adicionar tarefas diretamente no nível selecionado.
- **Cadastro de Tarefa (`CreatePdiGoalDialog.tsx`):** `Dialog` com desfoque contendo formulário React Hook Form + Zod com `Select` (membro, nível, pilar) e `DatePicker` (`Popover` + `Calendar`).
- **Testes (`backend/src/modules/pdi/pdi.spec.ts`):** cobertura unitária de `PdiGoal`, `CreatePdiGoalUseCase`, `ListPdiGoalsUseCase`, `UpdatePdiGoalStatusUseCase` e `DeletePdiGoalUseCase`.
