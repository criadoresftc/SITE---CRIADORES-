import type {
  AuthenticatedUser,
  MemberOption,
  PdiGoal,
  PdiLevel,
  PdiStatus,
} from '@/types/domain';

export interface MemberPdiRow {
  memberId: string;
  name: string;
  department: string | null;
  currentLevel: PdiLevel;
  goals: PdiGoal[];
  byLevel: Record<PdiLevel, PdiGoal[]>;
  totalGoals: number;
  completedGoals: number;
  inProgressGoals: number;
  progressPercent: number;
}

export function computeMemberCurrentLevel(
  byLevel: Record<PdiLevel, PdiGoal[]>,
): PdiLevel {
  const hasActiveOrDone = (list: PdiGoal[]) =>
    list.some((g) => g.status === 'EM_ANDAMENTO' || g.status === 'CONCLUIDO');
  const allCompleted = (list: PdiGoal[]) =>
    list.length > 0 && list.every((g) => g.status === 'CONCLUIDO');

  if (
    hasActiveOrDone(byLevel.AVANCADO) ||
    (allCompleted(byLevel.INICIANTE) && allCompleted(byLevel.MEDIANO))
  ) {
    return 'AVANCADO';
  }

  if (hasActiveOrDone(byLevel.MEDIANO) || allCompleted(byLevel.INICIANTE)) {
    return 'MEDIANO';
  }

  return 'INICIANTE';
}

export function getLevelBadgeVariant(
  level: PdiLevel,
): 'secondary' | 'mediano' | 'avancado' {
  if (level === 'AVANCADO') return 'avancado';
  if (level === 'MEDIANO') return 'mediano';
  return 'secondary';
}

export function getStatusBadgeVariant(
  status: PdiStatus,
): 'warning' | 'pink' | 'default' {
  if (status === 'CONCLUIDO') return 'default';
  if (status === 'EM_ANDAMENTO') return 'pink';
  return 'warning';
}

export function buildMemberPdiRows(params: {
  goals: PdiGoal[];
  memberOptions: MemberOption[];
  currentUser: AuthenticatedUser | null;
  isManagerOrAdmin: boolean;
}): MemberPdiRow[] {
  const memberMap = new Map<
    string,
    { id: string; name: string; department: string | null; goals: PdiGoal[] }
  >();

  if (params.isManagerOrAdmin) {
    for (const option of params.memberOptions) {
      memberMap.set(option.id, {
        id: option.id,
        name: option.name,
        department: option.department,
        goals: [],
      });
    }
  } else if (params.currentUser) {
    memberMap.set(params.currentUser.id, {
      id: params.currentUser.id,
      name: params.currentUser.name,
      department: params.currentUser.department,
      goals: [],
    });
  }

  for (const goal of params.goals) {
    const existing = memberMap.get(goal.memberId);
    if (existing) {
      existing.goals.push(goal);
    } else if (goal.member) {
      memberMap.set(goal.memberId, {
        id: goal.member.id,
        name: goal.member.name,
        department: goal.member.department,
        goals: [goal],
      });
    }
  }

  const rows: MemberPdiRow[] = [];

  for (const entry of memberMap.values()) {
    const byLevel: Record<PdiLevel, PdiGoal[]> = {
      INICIANTE: [],
      MEDIANO: [],
      AVANCADO: [],
    };

    for (const goal of entry.goals) {
      byLevel[goal.level].push(goal);
    }

    const totalGoals = entry.goals.length;
    const completedGoals = entry.goals.filter(
      (g) => g.status === 'CONCLUIDO',
    ).length;
    const inProgressGoals = entry.goals.filter(
      (g) => g.status === 'EM_ANDAMENTO',
    ).length;

    rows.push({
      memberId: entry.id,
      name: entry.name,
      department: entry.department,
      currentLevel: computeMemberCurrentLevel(byLevel),
      goals: entry.goals,
      byLevel,
      totalGoals,
      completedGoals,
      inProgressGoals,
      progressPercent:
        totalGoals === 0 ? 0 : Math.round((completedGoals / totalGoals) * 100),
    });
  }

  return rows.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}
