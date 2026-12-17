# Spec 003 — PDI (Plano de Desenvolvimento Individual)

- **Módulo:** `pdi`
- **Status:** Aprovada para MVP
- **Prioridade:** P1 (Primeiro Módulo Funcional)

## 1. Contexto e Objetivo
O **PDI (Plano de Desenvolvimento Individual)** é o primeiro módulo operacional da plataforma **Criadores #21078**. Ele permite planejar, acompanhar e concluir metas de evolução técnica e comportamental de cada membro da equipe.

## 2. Regras de Domínio (DDD)
- **Entidade:** `PdiGoal`
  - `id`: UUID
  - `title`: string (mínimo 3 caracteres)
  - `description`: string
  - `pillar`: Enum `PdiPillar` (`TECNICO` | `LIDERANCA` | `COMUNICACAO` | `GESTAO`)
  - `status`: Enum `PdiStatus` (`PENDENTE` | `EM_ANDAMENTO` | `CONCLUIDO`)
  - `dueDate`: Date opcional
  - `memberId`: UUID (referência ao membro responsável pela meta)
  - `createdById`: UUID (quem criou a meta)
  - `createdAt` / `updatedAt`: Date
- **Regras de Autorização:**
  - `ADMIN` e `GESTOR` podem listar todas as metas, filtrar por status/pilar, criar metas para qualquer membro ativo, alterar status e remover metas.
  - `MEMBRO` visualiza apenas as metas atribuídas a si mesmo e pode atualizar o status (`PENDENTE` -> `EM_ANDAMENTO` -> `CONCLUIDO`) apenas das suas próprias metas.

## 3. Histórias de Usuário e Critérios de Aceite

### US-01: Criar meta de desenvolvimento (ADMIN e GESTOR)
- **Como** ADMIN ou GESTOR
- **Quero** criar uma meta de PDI atribuída a um membro específico, definindo título, descrição, pilar e prazo
- **Para** estruturar o plano de evolução individual da equipe.
- **Critérios de Aceite:**
  - Formulário com validação via React Hook Form + Zod, usando `Select` e `DatePicker` (`Popover` + `Calendar`) do `shadcn/ui`.
  - Lista de membros selecionáveis carregada via endpoint seguro de opções (`/api/pdi/members-options`, disponível para `ADMIN` e `GESTOR`, retornando apenas `id`, `name` e `department` — sem expor a tela nem os dados administrativos completos de membros).

### US-02: Acompanhar e atualizar progresso do PDI
- **Como** integrante da equipe (ADMIN, GESTOR ou MEMBRO)
- **Quero** visualizar um painel com resumo (Total, Pendentes, Em Andamento, Concluídas) e atualizar o status das metas permitidas
- **Para** acompanhar a evolução individual e coletiva em tempo real.
- **Critérios de Aceite:**
  - Exibir estados de loading (skeleton), erro (alerta com retry) e estado vazio.
  - Filtros por status usando `Select` do `shadcn/ui`.

## 4. Fronteira DDD (`backend/src/modules/pdi`)
- **Domain:** Entidade `PdiGoal`, Enums `PdiStatus` e `PdiPillar`, interface `PdiGoalRepository`.
- **Application:** `CreatePdiGoalUseCase`, `ListPdiGoalsUseCase`, `UpdatePdiGoalStatusUseCase`, `DeletePdiGoalUseCase`, `ListPdiMemberOptionsUseCase`.
- **Infrastructure:** `PrismaPdiGoalRepository`.
- **Presentation:** `PdiController` (`GET /api/pdi`, `GET /api/pdi/members-options`, `POST /api/pdi`, `PATCH /api/pdi/:id/status`, `DELETE /api/pdi/:id`).
