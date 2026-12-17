export type MemberRole = 'ADMIN' | 'GESTOR' | 'MEMBRO';

export type PdiLevel = 'INICIANTE' | 'MEDIANO' | 'AVANCADO';

export type PdiPillar = 'TECNICO' | 'LIDERANCA' | 'COMUNICACAO' | 'GESTAO';

export type PdiStatus = 'PENDENTE' | 'EM_ANDAMENTO' | 'CONCLUIDO';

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

export interface PdiTask {
  id: string;
  title: string;
  isCompleted: boolean;
  order: number;
  goalId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PdiGoal {
  id: string;
  title: string;
  description: string;
  level: PdiLevel;
  pillar: PdiPillar;
  status: PdiStatus;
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
  tasks: PdiTask[];
  createdAt: string;
  updatedAt: string;
}

export const MEMBER_ROLE_LABELS: Record<MemberRole, string> = {
  ADMIN: 'Admin',
  GESTOR: 'Gestor',
  MEMBRO: 'Membro',
};

export const PDI_LEVEL_LABELS: Record<PdiLevel, string> = {
  INICIANTE: 'Iniciante',
  MEDIANO: 'Mediano',
  AVANCADO: 'Avançado',
};

export const PDI_LEVEL_ORDER: PdiLevel[] = ['INICIANTE', 'MEDIANO', 'AVANCADO'];

export const PDI_PILLAR_LABELS: Record<PdiPillar, string> = {
  TECNICO: 'Técnico',
  LIDERANCA: 'Liderança',
  COMUNICACAO: 'Comunicação',
  GESTAO: 'Gestão',
};

export const PDI_STATUS_LABELS: Record<PdiStatus, string> = {
  PENDENTE: 'Pendente',
  EM_ANDAMENTO: 'Em andamento',
  CONCLUIDO: 'Concluído',
};
