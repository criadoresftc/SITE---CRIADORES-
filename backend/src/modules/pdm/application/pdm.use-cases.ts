import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthenticatedUser } from '../../auth/domain/auth.types';
import { MemberRole } from '../../members/domain/member-role.enum';
import {
  MEMBER_REPOSITORY,
  MemberOption,
  MemberRepository,
} from '../../members/domain/member.repository';
import { PdmGoal, PdmGoalProps } from '../domain/pdm-goal.entity';
import {
  PDM_GOAL_REPOSITORY,
  PdmGoalRepository,
} from '../domain/pdm-goal.repository';
import { PdmPillar, PdmStatus } from '../domain/pdm.enums';

@Injectable()
export class ListPdmGoalsUseCase {
  constructor(
    @Inject(PDM_GOAL_REPOSITORY)
    private readonly pdmGoalRepository: PdmGoalRepository,
  ) {}

  async execute(params: {
    actor: AuthenticatedUser;
    status?: PdmStatus;
    pillar?: PdmPillar;
  }): Promise<PdmGoalProps[]> {
    const memberId =
      params.actor.role === MemberRole.MEMBRO ? params.actor.id : undefined;

    const goals = await this.pdmGoalRepository.findAll({
      memberId,
      status: params.status,
      pillar: params.pillar,
    });

    return goals.map((goal) => goal.toJSON());
  }
}

@Injectable()
export class ListPdmMemberOptionsUseCase {
  constructor(
    @Inject(MEMBER_REPOSITORY)
    private readonly memberRepository: MemberRepository,
  ) {}

  async execute(): Promise<MemberOption[]> {
    return this.memberRepository.findActiveOptions();
  }
}

@Injectable()
export class CreatePdmGoalUseCase {
  constructor(
    @Inject(PDM_GOAL_REPOSITORY)
    private readonly pdmGoalRepository: PdmGoalRepository,
    @Inject(MEMBER_REPOSITORY)
    private readonly memberRepository: MemberRepository,
  ) {}

  async execute(params: {
    actor: AuthenticatedUser;
    title: string;
    description: string;
    pillar: PdmPillar;
    memberId: string;
    dueDate?: string;
  }): Promise<PdmGoalProps> {
    const targetMember = await this.memberRepository.findById(params.memberId);
    if (!targetMember || !targetMember.isActive) {
      throw new NotFoundException('Membro de destino não encontrado ou inativo.');
    }

    const parsedDueDate = params.dueDate ? new Date(params.dueDate) : null;
    if (parsedDueDate && Number.isNaN(parsedDueDate.getTime())) {
      throw new BadRequestException('Data limite inválida.');
    }

    let validData: ReturnType<typeof PdmGoal.validateNew>;
    try {
      validData = PdmGoal.validateNew({
        title: params.title,
        description: params.description,
        pillar: params.pillar,
        dueDate: parsedDueDate,
        memberId: params.memberId,
        createdById: params.actor.id,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Dados da meta inválidos.';
      throw new BadRequestException(message);
    }

    const created = await this.pdmGoalRepository.create(validData);
    return created.toJSON();
  }
}

@Injectable()
export class UpdatePdmGoalStatusUseCase {
  constructor(
    @Inject(PDM_GOAL_REPOSITORY)
    private readonly pdmGoalRepository: PdmGoalRepository,
  ) {}

  async execute(params: {
    actor: AuthenticatedUser;
    goalId: string;
    status: PdmStatus;
  }): Promise<PdmGoalProps> {
    const existing = await this.pdmGoalRepository.findById(params.goalId);
    if (!existing) {
      throw new NotFoundException('Meta de PDM não encontrada.');
    }

    if (
      params.actor.role === MemberRole.MEMBRO &&
      existing.memberId !== params.actor.id
    ) {
      throw new ForbiddenException(
        'Você só pode atualizar o status das suas próprias metas.',
      );
    }

    const updated = await this.pdmGoalRepository.updateStatus(
      params.goalId,
      params.status,
    );
    return updated.toJSON();
  }
}

@Injectable()
export class DeletePdmGoalUseCase {
  constructor(
    @Inject(PDM_GOAL_REPOSITORY)
    private readonly pdmGoalRepository: PdmGoalRepository,
  ) {}

  async execute(goalId: string): Promise<void> {
    const existing = await this.pdmGoalRepository.findById(goalId);
    if (!existing) {
      throw new NotFoundException('Meta de PDM não encontrada.');
    }
    await this.pdmGoalRepository.delete(goalId);
  }
}
