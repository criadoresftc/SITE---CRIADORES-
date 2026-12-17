import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  MEMBER_REPOSITORY,
  MemberRepository,
} from '../../members/domain/member.repository';
import { PASSWORD_HASHER, PasswordHasher } from '../domain/auth.types';

export interface ChangePasswordInput {
  memberId: string;
  currentPassword: string;
  newPassword: string;
}

@Injectable()
export class ChangePasswordUseCase {
  constructor(
    @Inject(MEMBER_REPOSITORY)
    private readonly memberRepository: MemberRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: ChangePasswordInput): Promise<void> {
    const member = await this.memberRepository.findById(input.memberId);
    if (!member || !member.isActive) {
      throw new UnauthorizedException('Sessão inválida ou membro inativo.');
    }

    const matchesCurrent = await this.passwordHasher.compare(
      input.currentPassword,
      member.passwordHash,
    );
    if (!matchesCurrent) {
      throw new UnauthorizedException('A senha atual está incorreta.');
    }

    if (input.currentPassword === input.newPassword) {
      throw new BadRequestException(
        'A nova senha deve ser diferente da senha atual.',
      );
    }

    const newHash = await this.passwordHasher.hash(input.newPassword);
    await this.memberRepository.updatePassword(member.id, newHash);
  }
}
