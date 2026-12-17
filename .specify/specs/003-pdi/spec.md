# Spec 003 — PDI (Plano de Desenvolvimento Individual)

- **Módulo:** `pdi`
- **Status:** Atualizada (Tabela + Níveis + Modais Flutuantes com Blur)
- **Prioridade:** P1 (Primeiro Módulo Funcional)

## 1. Contexto e Objetivo
O **PDI (Plano de Desenvolvimento Individual)** organiza a evolução de cada membro da equipe **Criadores #21078** em **3 níveis progressivos** (`INICIANTE`, `MEDIANO`, `AVANCADO`), cada um com sua lista de tarefas.

## 2. Regras de Domínio (DDD)
- **Entidade:** `PdiGoal` (Meta do PDI)
  - Um nível (`INICIANTE`, `MEDIANO`, `AVANCADO`) pode conter **várias metas** para o mesmo membro.
  - Cada meta possui: `id`, `title`, `description`, `level`, `pillar`, `status`, `dueDate`, `memberId`, `createdById` e **uma lista ordenada de tarefas (`tasks: PdiTask[]`)**.
- **Sub-entidade:** `PdiTask` (Tarefa da Meta)
  - `id`: UUID, `title`: string (mínimo 2 caracteres), `isCompleted`: boolean, `order`: int, `goalId`: UUID.
  - Ao marcar/desmarcar ou adicionar/remover tarefas em uma meta, o `status` da meta é recalculado automaticamente (`PENDENTE` / `EM_ANDAMENTO` / `CONCLUIDO`).
- **Exportação em PDF:**
  - Exportar tabela estruturada do PDI (geral ou individual por membro) em arquivo `.pdf` contendo Membro, Nível, Meta, Pilar, Tarefas (`[x]` / `[ ]`), Status e Prazo.
- **Cálculo de Nível do Membro:**
  - `AVANCADO`: possui tarefa no nível Avançado em andamento/concluída, ou concluiu todas as tarefas de Iniciante e Mediano (havendo ao menos uma em Mediano).
  - `MEDIANO`: possui tarefa no nível Mediano em andamento/concluída, ou concluiu todas as tarefas de Iniciante (havendo ao menos uma em Iniciante).
  - `INICIANTE`: padrão inicial ou quando ainda há tarefas pendentes no nível Iniciante.

## 3. Requisitos de UI (`shadcn/ui` + `tailwind-variants`)
- **Tabela de Membros (`Table`):** exibe cada membro com área, nível atual, progresso geral e contagem por nível (`Iniciante`, `Mediano`, `Avançado`).
- **Detalhes do Membro (`Dialog` com `backdrop-blur` + `Tabs`):** ao clicar em um membro na tabela, abre janela flutuante desfocando o fundo e exibindo as tarefas separadas por nível (`Iniciante`, `Mediano`, `Avançado`), com atualização de status (`Select`) e exclusão (`ADMIN`/`GESTOR`).
- **Cadastro de Tarefa (`Dialog` com `backdrop-blur`):** botão "Nova tarefa" abre modal flutuante com fundo desfocado contendo o formulário React Hook Form + Zod (`Input`, `Textarea`, `Select` de membro/nível/pilar e `DatePicker` com `Calendar`).
