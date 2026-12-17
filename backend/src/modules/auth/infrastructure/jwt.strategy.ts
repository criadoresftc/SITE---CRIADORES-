import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import {
  MEMBER_REPOSITORY,
  MemberRepository,
} from '../../members/domain/member.repository';
import { AuthenticatedUser } from '../domain/auth.types';

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @Inject(MEMBER_REPOSITORY)
    private readonly memberRepository: MemberRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_SECRET') ??
        'criadores-21078-dev-secret-key',
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const member = await this.memberRepository.findById(payload.sub);

    if (!member || !member.isActive) {
      throw new UnauthorizedException('Sessão inválida ou membro inativo.');
    }

    return {
      id: member.id,
      name: member.name,
      email: member.email,
      role: member.role,
      department: member.department,
    };
  }
}
