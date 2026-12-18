# Constituição do Projeto — Criadores #21078

Este documento define os princípios arquiteturais, técnicos e visuais imutáveis da plataforma **Criadores #21078**, seguindo o fluxo de desenvolvimento orientado a especificações (**Spec-Kit / Specify**).

## 1. Identidade e Propósito
- **Nome Oficial:** Criadores #21078
- **Paleta Oficial:** Verde (`#22C55E` / `#16A34A`), Preto (`#09090B` / `#111315`) e Rosa (`#EC4899` / `#F472B6`) com superfícies neutras escuras de alto contraste e acessibilidade WCAG AA.
- **Hierarquia Organizacional (RBAC):**
  1. `ADMIN` — Controle total da plataforma. Único papel autorizado a visualizar a tela de Gestão de Membros e cadastrar novos membros.
  2. `GESTOR` — Acompanha e cria metas de PDI para os membros da equipe. Não tem acesso à tela ou aos endpoints de cadastro de membros.
  3. `MEMBRO` — Visualiza e atualiza o andamento das suas próprias metas no módulo PDI.

## 2. Arquitetura Backend (NestJS + DDD)
- Todo módulo de negócio (`Bounded Context`) deve ser isolado em `backend/src/modules/<modulo>/` com 4 camadas:
  - `domain/`: Entidades, Value Objects, Enums e contratos (interfaces) de Repositório. Sem dependências de framework ou ORM.
  - `application/`: Casos de Uso (`UseCases`), DTOs de entrada/saída e orquestração de regras de negócio.
  - `infrastructure/`: Implementações concretas de repositórios (Prisma/PostgreSQL), criptografia e integrações externas.
  - `presentation/`: Controllers NestJS, validação de entrada (`class-validator`), Guards e mapeamento HTTP.
- Banco de dados: **PostgreSQL** gerenciado no **Neon**.
- Hospedagem: **Render** (Web Service para API NestJS + Static Site para Frontend).

## 3. Arquitetura Frontend (React + TypeScript + shadcn/ui + tailwind-variants)
- Tipagem forte em TypeScript; uso proibido de `any`.
- **Obrigatoriedade de `shadcn/ui`:** Todos os elementos de interface devem utilizar **sempre** componentes oficiais do **shadcn/ui** (baseados em primitivos acessíveis **Radix UI** e `react-day-picker`), incluindo controles interativos e flutuantes como `Select`, `Popover`, `Calendar` (DatePicker), `Dialog`, `DropdownMenu`, `Button`, `Input`, `Textarea`, `Label`, `Card`, `Badge`, `Alert` e `Skeleton`. Controles nativos como `<select>` e `<input type="date">` são proibidos na camada de features quando existir equivalente no `shadcn/ui`.
- **Variações com `tv` (`tailwind-variants`):** Todas as variações visuais, tamanhos, estados e slots dos componentes devem ser declarados com **`tv`** do pacote `tailwind-variants` (substituindo `cva`).
- **Design System e Proibição de Cores Hardcoded (Regra Imutável):**
  - A única fonte de verdade de cores e efeitos visuais da plataforma é o bloco `@theme` e utilitários semânticos em `frontend/src/index.css`.
  - É **estritamente proibido** hardcodar cores (`#hex`, `rgb()`, `rgba()`, `hsl()`, `oklch()`) ou usar classes de cores literais da paleta padrão do Tailwind (como `text-white`, `bg-black`, `shadow-black`, `bg-amber-500`, `text-sky-300`, `bg-zinc-900`, etc.) em componentes, páginas, estilos inline ou utilitários.
  - Todo uso de cor na UI deve referenciar **exclusivamente tokens semânticos do Design System** (ex.: `bg-background`, `bg-card`, `text-foreground`, `text-primary`, `text-accent`, `border-border`, `bg-warning/15`, `text-info-foreground`, `bg-brand-rgb`, `bg-brand-ambient`, `shadow-accent-glow`).
  - Para integrações imperativas que não aceitam classes CSS diretamente (como `jsPDF`, Canvas ou gráficos), as cores devem ser lidas dinamicamente dos tokens CSS via `frontend/src/lib/design-tokens.ts` (`getThemeColorRgb`), nunca duplicadas em arrays RGB/hex no TypeScript.
  - Caso uma nova cor semântica seja realmente necessária, ela deve primeiro ser declarada como token em `frontend/src/index.css` (`@theme`) e somente depois referenciada nos componentes.
- Formulários validados com `React Hook Form` (`Controller` para componentes controlados do `shadcn/ui`) + `Zod`.
- Comunicação HTTP isolada em `src/services/`.
- Tratamento explícito de estados de `loading`, `error`, `success` e `empty`.
- Proteção em profundidade: rotas e itens de menu restritos ao `ADMIN` são ocultados na UI e protegidos por Guard de rota no frontend e `RolesGuard` no backend.

## 4. Governança Spec-Kit (Specify)
- Cada módulo maior possui seu próprio diretório em `.specify/specs/<NNN-nome-modulo>/` contendo `spec.md` (requisitos funcionais, histórias de usuário, critérios de aceite e regras de domínio) e `plan.md` (plano técnico DDD).
