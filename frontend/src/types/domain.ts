export type MemberRole = 'ADMIN' | 'GESTOR' | 'MEMBRO';

export type PdmPillar = 'TECNICO' | 'LIDERANCA' | 'COMUNICACAO' | 'GESTAO';

export type PdmStatus = 'PENDENTE' | 'EM_ANDAMENTO' | 'CONCLUIDO';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  department: string | null;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthenticatedUser;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  department: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MemberOption {
  id: string;
  name: string;
  department: string | null;
  role: MemberRole;
}

export interface PdmGoal {
  id: string;
  title: string;
  description: string;
  pillar: PdmPillar;
  status: PdmStatus;
  dueDate: string | null;
  memberId: string;
  createdById: string;
  member?: {
    id: string;
    name: string;
    department: string | null;
  };
  createdBy?: {
    id: string;
    name: string;
    department: string | null;
  };
  createdAt: string;
  updatedAt: string;
}

export const MEMBER_ROLE_LABELS: Record<MemberRole, string> = {
  ADMIN: 'Admin',
  GESTOR: 'Gestor',
  MEMBRO: 'Membro',
};

export const PDM_PILLAR_LABELS: Record<PdmPillar, string> = {
  TECNICO: 'Técnico',
  LIDERANCA: 'Liderança',
  COMUNICACAO: 'Comunicação',
  GESTAO: 'Gestão',
};

export const PDM_STATUS_LABELS: Record<PdmStatus, string> = {
  PENDENTE: 'Pendente',
  EM_ANDAMENTO: 'Em andamento',
  CONCLUIDO: 'Concluído',
};
