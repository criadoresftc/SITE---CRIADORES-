# Spec 001 — Autenticação e Controle de Acesso (RBAC)

- **Módulo:** `auth`
- **Status:** Aprovada para MVP
- **Prioridade:** P0 (Fundação de segurança)

## 1. Contexto e Objetivo
Garantir que apenas integrantes autenticados da equipe **Criadores #21078** acessem a plataforma e que cada ação respeite estritamente a hierarquia **ADMIN -> GESTOR -> MEMBRO**.

## 2. Papéis e Permissões (RBAC)

| Capacidade | ADMIN | GESTOR | MEMBRO |
| :--- | :---: | :---: | :---: |
| Autenticar-se na plataforma | Sim | Sim | Sim |
| Consultar próprio perfil (`/auth/me`) | Sim | Sim | Sim |
| Ver tela e cadastrar/gerenciar membros | **Sim** | Não | Não |
| Visualizar todas as metas do PDM | Sim | Sim | Não (apenas as próprias) |
| Criar/excluir metas de PDM | Sim | Sim | Não |
| Atualizar status de meta do PDM | Sim | Sim | Sim (apenas as próprias) |

## 3. Histórias de Usuário e Critérios de Aceite

### US-01: Login com e-mail e senha
- **Como** integrante da equipe Criadores #21078
- **Quero** entrar com meu e-mail e senha
- **Para** acessar os módulos permitidos ao meu perfil.
- **Critérios de Aceite:**
  - Senhas devem ser armazenadas com hash seguro (`bcryptjs`).
  - Em caso de credenciais inválidas ou membro inativo, retornar `401 Unauthorized` sem expor qual campo falhou.
  - Em caso de sucesso, retornar JWT assinado contendo `sub` (id), `email`, `name` e `role`.

### US-02: Validação de sessão e controle de papel
- **Como** sistema
- **Quero** validar o token JWT e o papel (`role`) em todas as rotas protegidas
- **Para** impedir acesso indevido tanto via UI quanto via chamadas diretas à API.
- **Critérios de Aceite:**
  - Requisições sem token válido retornam `401 Unauthorized`.
  - Requisições com papel não autorizado retornam `403 Forbidden`.

## 4. Fronteira DDD (`backend/src/modules/auth`)
- **Domain:** `AuthenticatedUser`, contrato `PasswordHasher`, contrato `TokenService`.
- **Application:** `LoginUseCase`, `GetCurrentMemberUseCase`.
- **Infrastructure:** `BcryptPasswordHasher`, `JwtTokenService`, `JwtStrategy`.
- **Presentation:** `AuthController` (`POST /api/auth/login`, `GET /api/auth/me`), `JwtAuthGuard`, `RolesGuard`, `@Roles()`, `@CurrentUser()`.
