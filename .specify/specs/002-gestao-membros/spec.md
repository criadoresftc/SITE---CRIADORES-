# Spec 002 — Gestão e Cadastro de Membros

- **Módulo:** `members`
- **Status:** Aprovada para MVP
- **Prioridade:** P0 (Core Administrativo)

## 1. Contexto e Objetivo
Permitir que o **ADMIN** da equipe **Criadores #21078** cadastre e gerencie todos os membros diretamente dentro da plataforma, mantendo total isolamento de visualização e execução para que **somente o ADMIN** veja essa tela e opere seus endpoints.

## 2. Regras de Domínio (DDD)
- **Entidade:** `Member`
  - `id`: UUID
  - `name`: string (mínimo 2 caracteres)
  - `email`: Value Object `Email` (normalizado em minúsculas, único na plataforma)
  - `passwordHash`: string
  - `role`: Enum `MemberRole` (`ADMIN` | `GESTOR` | `MEMBRO`)
  - `department`: string opcional (ex: Engenharia, Marketing, Gestão, Programação)
  - `isActive`: boolean (padrão `true`)
  - `createdAt` / `updatedAt`: Date
- **Invariantes:**
  - Não é permitido cadastrar dois membros com o mesmo e-mail (`409 Conflict`).
  - O próprio `ADMIN` autenticado não pode desativar ou rebaixar a si mesmo acidentalmente se for a própria sessão.
  - Nenhum endpoint deste módulo retorna `passwordHash`.

## 3. Histórias de Usuário e Critérios de Aceite

### US-01: Cadastrar novo membro (Somente ADMIN)
- **Como** ADMIN
- **Quero** cadastrar um novo membro informando nome, e-mail, senha inicial, cargo/papel (`ADMIN`, `GESTOR` ou `MEMBRO`) e área
- **Para** integrá-lo à plataforma Criadores #21078.
- **Critérios de Aceite:**
  - A rota `/membros` e o item de navegação "Membros" aparecem **exclusivamente** para usuários com `role === 'ADMIN'`.
  - Se um `GESTOR` ou `MEMBRO` tentar acessar `/membros` pela URL, deve ser redirecionado para `/pdi` (ou exibida tela de acesso negado).
  - Se um `GESTOR` ou `MEMBRO` chamar `POST /api/members` ou `GET /api/members`, a API deve retornar `403 Forbidden`.
  - Formulário validado com React Hook Form + Zod (feedback claro de loading, erro e sucesso).

### US-02: Listar e gerenciar membros cadastrados (Somente ADMIN)
- **Como** ADMIN
- **Quero** visualizar a lista de membros com seus papéis e status, podendo alterar papel ou ativar/desativar um membro
- **Para** manter a equipe atualizada e segura.
- **Critérios de Aceite:**
  - Exibir estado vazio amigável caso haja apenas o admin inicial.
  - Permitir alternar papel (`ADMIN`, `GESTOR`, `MEMBRO`) e status (`Ativo`/`Inativo`).

## 4. Fronteira DDD (`backend/src/modules/members`)
- **Domain:** Entidade `Member`, VO `Email`, Enum `MemberRole`, interface `MemberRepository`.
- **Application:** `CreateMemberUseCase`, `ListMembersUseCase`, `UpdateMemberRoleUseCase`, `ToggleMemberStatusUseCase`.
- **Infrastructure:** `PrismaMemberRepository`.
- **Presentation:** `MembersController` (`GET /api/members`, `POST /api/members`, `PATCH /api/members/:id/role`, `PATCH /api/members/:id/status`) — todos protegidos por `@Roles(MemberRole.ADMIN)`.
