# Spec 003 — PDI (Plano de Desenvolvimento Individual)

- **Módulo:** `pdi`
- **Status:** Atualizada (Tabela + Níveis + Modais Flutuantes com Blur)
- **Prioridade:** P1 (Primeiro Módulo Funcional)

## 1. Contexto e Objetivo
O **PDI (Plano de Desenvolvimento Individual)** organiza a evolução de cada membro da equipe **Criadores #21078** em **3 níveis progressivos** (`INICIANTE`, `MEDIANO`, `AVANCADO`), cada um com sua lista de tarefas.

## 2. Regras de Domínio (DDD)
- **Entidade:** `PdiGoal` (Tarefa do PDI)
  - `id`: UUID
  - `title`: string (mínimo 3 caracteres)
  - `description`: string (mínimo 5 caracteres)
  - `level`: Enum `PdiLevel` (`INICIANTE` | `MEDIANO` | `AVANCADO`)
  - `pillar`: Enum `PdiPillar` (`TECNICO` | `LIDERANCA` | `COMUNICACAO` | `GESTAO`)
  - `status`: Enum `PdiStatus` (`PENDENTE` | `EM_ANDAMENTO` | `CONCLUIDO`)
  - `dueDate`: Date opcional
  - `memberId`: UUID (membro responsável)
  - `createdById`: UUID (quem criou)
- **Cálculo de Nível do Membro:**
  - `AVANCADO`: possui tarefa no nível Avançado em andamento/concluída, ou concluiu todas as tarefas de Iniciante e Mediano (havendo ao menos uma em Mediano).
  - `MEDIANO`: possui tarefa no nível Mediano em andamento/concluída, ou concluiu todas as tarefas de Iniciante (havendo ao menos uma em Iniciante).
  - `INICIANTE`: padrão inicial ou quando ainda há tarefas pendentes no nível Iniciante.

## 3. Requisitos de UI (`shadcn/ui` + `tailwind-variants`)
- **Tabela de Membros (`Table`):** exibe cada membro com área, nível atual, progresso geral e contagem por nível (`Iniciante`, `Mediano`, `Avançado`).
- **Detalhes do Membro (`Dialog` com `backdrop-blur` + `Tabs`):** ao clicar em um membro na tabela, abre janela flutuante desfocando o fundo e exibindo as tarefas separadas por nível (`Iniciante`, `Mediano`, `Avançado`), com atualização de status (`Select`) e exclusão (`ADMIN`/`GESTOR`).
- **Cadastro de Tarefa (`Dialog` com `backdrop-blur`):** botão "Nova tarefa" abre modal flutuante com fundo desfocado contendo o formulário React Hook Form + Zod (`Input`, `Textarea`, `Select` de membro/nível/pilar e `DatePicker` com `Calendar`).
