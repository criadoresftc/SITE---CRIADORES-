import { Module } from '@nestjs/common';
import { PASSWORD_HASHER } from '../auth/domain/auth.types';
import { BcryptPasswordHasher } from '../auth/infrastructure/bcrypt-password-hasher';
import {
  CreateMemberUseCase,
  ListMembersUseCase,
  ToggleMemberStatusUseCase,
  UpdateMemberRoleUseCase,
  UpdateMemberUseCase,
} from './application/member.use-cases';
import { MEMBER_REPOSITORY } from './domain/member.repository';
import { PrismaMemberRepository } from './infrastructure/prisma-member.repository';
import { MembersController } from './presentation/members.controller';

@Module({
  controllers: [MembersController],
  providers: [
    {
      provide: MEMBER_REPOSITORY,
      useClass: PrismaMemberRepository,
    },
    {
      provide: PASSWORD_HASHER,
      useClass: BcryptPasswordHasher,
    },
    CreateMemberUseCase,
    ListMembersUseCase,
    UpdateMemberUseCase,
    UpdateMemberRoleUseCase,
    ToggleMemberStatusUseCase,
  ],
  exports: [MEMBER_REPOSITORY],
})
export class MembersModule {}
