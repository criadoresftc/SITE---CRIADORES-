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
import { PdiGoal, PdiGoalProps } from '../domain/pdi-goal.entity';
import {
  PDI_GOAL_REPOSITORY,
  PdiGoalRepository,
} from '../domain/pdi-goal.repository';
import { PdiLevel, PdiPillar, PdiStatus } from '../domain/pdi.enums';

@Injectable()
export class ListPdiGoalsUseCase {
  constructor(
    @Inject(PDI_GOAL_REPOSITORY)
    private readonly pdiGoalRepository: PdiGoalRepository,
  ) {}

  async execute(params: {
    actor: AuthenticatedUser;
    level?: PdiLevel;
    status?: PdiStatus;
    pillar?: PdiPillar;
  }): Promise<PdiGoalProps[]> {
    const memberId =
      params.actor.role === MemberRole.MEMBRO ? params.actor.id : undefined;

    const goals = await this.pdiGoalRepository.findAll({
      memberId,
      level: params.level,
      status: params.status,
      pillar: params.pillar,
    });

    return goals.map((goal) => goal.toJSON());
  }
}

@Injectable()
export class ListPdiMemberOptionsUseCase {
  constructor(
    @Inject(MEMBER_REPOSITORY)
    private readonly memberRepository: MemberRepository,
  ) {}

  async execute(): Promise<MemberOption[]> {
    return this.memberRepository.findActiveOptions();
  }
}

@Injectable()
export class CreatePdiGoalUseCase {
  constructor(
    @Inject(PDI_GOAL_REPOSITORY)
    private readonly pdiGoalRepository: PdiGoalRepository,
    @Inject(MEMBER_REPOSITORY)
    private readonly memberRepository: MemberRepository,
  ) {}

  async execute(params: {
    actor: AuthenticatedUser;
    title: string;
    description: string;
    level: PdiLevel;
    pillar: PdiPillar;
    memberId: string;
    dueDate?: string;
  }): Promise<PdiGoalProps> {
    const targetMember = await this.memberRepository.findById(params.memberId);
    if (!targetMember || !targetMember.isActive) {
      throw new NotFoundException('Membro de destino não encontrado ou inativo.');
    }

    const parsedDueDate = params.dueDate ? new Date(params.dueDate) : null;
    if (parsedDueDate && Number.isNaN(parsedDueDate.getTime())) {
      throw new BadRequestException('Data limite inválida.');
    }

    let validData: ReturnType<typeof PdiGoal.validateNew>;
    try {
      validData = PdiGoal.validateNew({
        title: params.title,
        description: params.description,
        level: params.level,
        pillar: params.pillar,
        dueDate: parsedDueDate,
        memberId: params.memberId,
        createdById: params.actor.id,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Dados da tarefa inválidos.';
      throw new BadRequestException(message);
    }

    const created = await this.pdiGoalRepository.create(validData);
    return created.toJSON();
  }
}

@Injectable()
export class UpdatePdiGoalStatusUseCase {
  constructor(
    @Inject(PDI_GOAL_REPOSITORY)
    private readonly pdiGoalRepository: PdiGoalRepository,
  ) {}

  async execute(params: {
    actor: AuthenticatedUser;
    goalId: string;
    status: PdiStatus;
  }): Promise<PdiGoalProps> {
    const existing = await this.pdiGoalRepository.findById(params.goalId);
    if (!existing) {
      throw new NotFoundException('Tarefa de PDI não encontrada.');
    }

    if (
      params.actor.role === MemberRole.MEMBRO &&
      existing.memberId !== params.actor.id
    ) {
      throw new ForbiddenException(
        'Você só pode atualizar o status das suas próprias tarefas.',
      );
    }

    const updated = await this.pdiGoalRepository.updateStatus(
      params.goalId,
      params.status,
    );
    return updated.toJSON();
  }
}

@Injectable()
export class DeletePdiGoalUseCase {
  constructor(
    @Inject(PDI_GOAL_REPOSITORY)
    private readonly pdiGoalRepository: PdiGoalRepository,
  ) {}

  async execute(goalId: string): Promise<void> {
    const existing = await this.pdiGoalRepository.findById(goalId);
    if (!existing) {
      throw new NotFoundException('Tarefa de PDI não encontrada.');
    }
    await this.pdiGoalRepository.delete(goalId);
  }
}
