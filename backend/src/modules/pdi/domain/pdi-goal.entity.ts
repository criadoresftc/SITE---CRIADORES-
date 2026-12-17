import { PdiLevel, PdiPillar, PdiStatus } from './pdi.enums';

export interface PdiGoalMemberSummary {
  id: string;
  name: string;
  department: string | null;
}

export interface PdiTaskProps {
  id: string;
  title: string;
  isCompleted: boolean;
  order: number;
  goalId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PdiGoalProps {
  id: string;
  title: string;
  description: string;
  level: PdiLevel;
  pillar: PdiPillar;
  status: PdiStatus;
  dueDate: Date | null;
  memberId: string;
  createdById: string;
  member?: PdiGoalMemberSummary;
  createdBy?: PdiGoalMemberSummary;
  tasks: PdiTaskProps[];
  createdAt: Date;
  updatedAt: Date;
}

export class PdiGoal {
  private constructor(private readonly props: PdiGoalProps) {}

  static reconstitute(props: PdiGoalProps): PdiGoal {
    return new PdiGoal(props);
  }

  static computeStatusFromTasks(
    tasks: Array<{ isCompleted: boolean }>,
  ): PdiStatus {
    if (tasks.length === 0) return PdiStatus.PENDENTE;
    const completedCount = tasks.filter((t) => t.isCompleted).length;
    if (completedCount === 0) return PdiStatus.PENDENTE;
    if (completedCount === tasks.length) return PdiStatus.CONCLUIDO;
    return PdiStatus.EM_ANDAMENTO;
  }

  static validateNew(params: {
    title: string;
    description: string;
    level: PdiLevel;
    pillar: PdiPillar;
    dueDate?: Date | null;
    memberId: string;
    createdById: string;
    tasks?: string[];
  }): {
    title: string;
    description: string;
    level: PdiLevel;
    pillar: PdiPillar;
    status: PdiStatus;
    dueDate: Date | null;
    memberId: string;
    createdById: string;
    tasks: string[];
  } {
    const title = params.title.trim();
    const description = params.description.trim();

    if (title.length < 3) {
      throw new Error('O título da meta de PDI deve ter ao menos 3 caracteres.');
    }

    if (description.length < 5) {
      throw new Error(
        'A descrição da meta de PDI deve ter ao menos 5 caracteres.',
      );
    }

    const cleanTasks = (params.tasks ?? [])
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    for (const taskTitle of cleanTasks) {
      if (taskTitle.length < 2) {
        throw new Error('Cada tarefa deve ter ao menos 2 caracteres.');
      }
    }

    return {
      title,
      description,
      level: params.level,
      pillar: params.pillar,
      status: PdiStatus.PENDENTE,
      dueDate: params.dueDate ?? null,
      memberId: params.memberId,
      createdById: params.createdById,
      tasks: cleanTasks,
    };
  }

  get id(): string {
    return this.props.id;
  }

  get memberId(): string {
    return this.props.memberId;
  }

  get tasks(): PdiTaskProps[] {
    return this.props.tasks;
  }

  toJSON(): PdiGoalProps {
    return { ...this.props };
  }
}
