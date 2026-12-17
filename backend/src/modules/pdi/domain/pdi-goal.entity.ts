import { PdiLevel, PdiPillar, PdiStatus } from './pdi.enums';

export interface PdiGoalMemberSummary {
  id: string;
  name: string;
  department: string | null;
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
  createdAt: Date;
  updatedAt: Date;
}

export class PdiGoal {
  private constructor(private readonly props: PdiGoalProps) {}

  static reconstitute(props: PdiGoalProps): PdiGoal {
    return new PdiGoal(props);
  }

  static validateNew(params: {
    title: string;
    description: string;
    level: PdiLevel;
    pillar: PdiPillar;
    dueDate?: Date | null;
    memberId: string;
    createdById: string;
  }): {
    title: string;
    description: string;
    level: PdiLevel;
    pillar: PdiPillar;
    status: PdiStatus;
    dueDate: Date | null;
    memberId: string;
    createdById: string;
  } {
    const title = params.title.trim();
    const description = params.description.trim();

    if (title.length < 3) {
      throw new Error('O título da tarefa de PDI deve ter ao menos 3 caracteres.');
    }

    if (description.length < 5) {
      throw new Error(
        'A descrição da tarefa de PDI deve ter ao menos 5 caracteres.',
      );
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
    };
  }

  get id(): string {
    return this.props.id;
  }

  get memberId(): string {
    return this.props.memberId;
  }

  toJSON(): PdiGoalProps {
    return { ...this.props };
  }
}
