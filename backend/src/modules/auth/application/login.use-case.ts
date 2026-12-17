import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  MEMBER_REPOSITORY,
  MemberRepository,
} from '../../members/domain/member.repository';
import {
  AuthenticatedUser,
  PASSWORD_HASHER,
  PasswordHasher,
} from '../domain/auth.types';

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginOutput {
  accessToken: string;
  user: AuthenticatedUser;
}

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(MEMBER_REPOSITORY)
    private readonly memberRepository: MemberRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasher,
    private readonly jwtService: JwtService,
  ) {}

  async execute(input: LoginInput): Promise<LoginOutput> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const member = await this.memberRepository.findByEmail(normalizedEmail);

    if (!member || !member.isActive) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    const isValidPassword = await this.passwordHasher.compare(
      input.password,
      member.passwordHash,
    );

    if (!isValidPassword) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: member.id,
      email: member.email,
      role: member.role,
    });

    return {
      accessToken,
      user: {
        id: member.id,
        name: member.name,
        email: member.email,
        role: member.role,
        department: member.department,
      },
    };
  }
}
