import { PdmPillar, PdmStatus } from './pdm.enums';

export interface PdmGoalMemberSummary {
  id: string;
  name: string;
  department: string | null;
}

export interface PdmGoalProps {
  id: string;
  title: string;
  description: string;
  pillar: PdmPillar;
  status: PdmStatus;
  dueDate: Date | null;
  memberId: string;
  createdById: string;
  member?: PdmGoalMemberSummary;
  createdBy?: PdmGoalMemberSummary;
  createdAt: Date;
  updatedAt: Date;
}

export class PdmGoal {
  private constructor(private readonly props: PdmGoalProps) {}

  static reconstitute(props: PdmGoalProps): PdmGoal {
    return new PdmGoal(props);
  }

  static validateNew(params: {
    title: string;
    description: string;
    pillar: PdmPillar;
    dueDate?: Date | null;
    memberId: string;
    createdById: string;
  }): {
    title: string;
    description: string;
    pillar: PdmPillar;
    status: PdmStatus;
    dueDate: Date | null;
    memberId: string;
    createdById: string;
  } {
    const title = params.title.trim();
    const description = params.description.trim();

    if (title.length < 3) {
      throw new Error('O título da meta de PDM deve ter ao menos 3 caracteres.');
    }

    if (description.length < 5) {
      throw new Error(
        'A descrição da meta de PDM deve ter ao menos 5 caracteres.',
      );
    }

    return {
      title,
      description,
      pillar: params.pillar,
      status: PdmStatus.PENDENTE,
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

  toJSON(): PdmGoalProps {
    return { ...this.props };
  }
}
