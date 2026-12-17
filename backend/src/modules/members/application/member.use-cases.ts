import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  PASSWORD_HASHER,
  PasswordHasher,
} from '../../auth/domain/auth.types';
import { Member, PublicMemberView } from '../domain/member.entity';
import { MemberRole } from '../domain/member-role.enum';
import {
  MEMBER_REPOSITORY,
  MemberRepository,
} from '../domain/member.repository';

export interface CreateMemberInput {
  name: string;
  email: string;
  password: string;
  role: MemberRole;
  department?: string;
}

@Injectable()
export class CreateMemberUseCase {
  constructor(
    @Inject(MEMBER_REPOSITORY)
    private readonly memberRepository: MemberRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: CreateMemberInput): Promise<PublicMemberView> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = await this.memberRepository.findByEmail(normalizedEmail);

    if (existing) {
      throw new ConflictException('Já existe um membro cadastrado com este e-mail.');
    }

    const passwordHash = await this.passwordHasher.hash(input.password);

    let draft: ReturnType<typeof Member.createNew>;
    try {
      draft = Member.createNew({
        name: input.name,
        email: normalizedEmail,
        passwordHash,
        role: input.role,
        department: input.department,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Dados do membro inválidos.';
      throw new BadRequestException(message);
    }

    const created = await this.memberRepository.create({
      name: draft.name,
      email: draft.email.getValue(),
      passwordHash: draft.passwordHash,
      role: draft.role,
      department: draft.department,
      isActive: draft.isActive,
    });

    return created.toPublicView();
  }
}

@Injectable()
export class ListMembersUseCase {
  constructor(
    @Inject(MEMBER_REPOSITORY)
    private readonly memberRepository: MemberRepository,
  ) {}

  async execute(): Promise<PublicMemberView[]> {
    const members = await this.memberRepository.findAll();
    return members.map((member) => member.toPublicView());
  }
}

@Injectable()
export class UpdateMemberUseCase {
  constructor(
    @Inject(MEMBER_REPOSITORY)
    private readonly memberRepository: MemberRepository,
  ) {}

  async execute(params: {
    targetMemberId: string;
    actorId: string;
    name: string;
    role: MemberRole;
    department?: string;
  }): Promise<PublicMemberView> {
    const cleanName = params.name.trim();
    if (cleanName.length < 2) {
      throw new BadRequestException(
        'O nome do membro deve ter pelo menos 2 caracteres.',
      );
    }

    if (
      params.targetMemberId === params.actorId &&
      params.role !== MemberRole.ADMIN
    ) {
      throw new BadRequestException(
        'Você não pode remover seu próprio papel de ADMIN.',
      );
    }

    const existing = await this.memberRepository.findById(
      params.targetMemberId,
    );
    if (!existing) {
      throw new NotFoundException('Membro não encontrado.');
    }

    const updated = await this.memberRepository.update(params.targetMemberId, {
      name: cleanName,
      role: params.role,
      department: params.department?.trim() || null,
    });
    return updated.toPublicView();
  }
}

@Injectable()
export class UpdateMemberRoleUseCase {
  constructor(
    @Inject(MEMBER_REPOSITORY)
    private readonly memberRepository: MemberRepository,
  ) {}

  async execute(params: {
    targetMemberId: string;
    actorId: string;
    role: MemberRole;
  }): Promise<PublicMemberView> {
    if (params.targetMemberId === params.actorId && params.role !== MemberRole.ADMIN) {
      throw new BadRequestException(
        'Você não pode remover seu próprio papel de ADMIN.',
      );
    }

    const existing = await this.memberRepository.findById(params.targetMemberId);
    if (!existing) {
      throw new NotFoundException('Membro não encontrado.');
    }

    const updated = await this.memberRepository.updateRole(
      params.targetMemberId,
      params.role,
    );
    return updated.toPublicView();
  }
}

@Injectable()
export class ToggleMemberStatusUseCase {
  constructor(
    @Inject(MEMBER_REPOSITORY)
    private readonly memberRepository: MemberRepository,
  ) {}

  async execute(params: {
    targetMemberId: string;
    actorId: string;
    isActive: boolean;
  }): Promise<PublicMemberView> {
    if (params.targetMemberId === params.actorId && !params.isActive) {
      throw new BadRequestException(
        'Você não pode desativar sua própria conta de ADMIN.',
      );
    }

    const existing = await this.memberRepository.findById(params.targetMemberId);
    if (!existing) {
      throw new NotFoundException('Membro não encontrado.');
    }

    const updated = await this.memberRepository.updateStatus(
      params.targetMemberId,
      params.isActive,
    );
    return updated.toPublicView();
  }
}
