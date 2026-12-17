import { Module } from '@nestjs/common';
import { MembersModule } from '../members/members.module';
import {
  CreatePdiGoalUseCase,
  DeletePdiGoalUseCase,
  ListPdiGoalsUseCase,
  ListPdiMemberOptionsUseCase,
  UpdatePdiGoalStatusUseCase,
} from './application/pdi.use-cases';
import { PDI_GOAL_REPOSITORY } from './domain/pdi-goal.repository';
import { PrismaPdiGoalRepository } from './infrastructure/prisma-pdi-goal.repository';
import { PdiController } from './presentation/pdi.controller';

@Module({
  imports: [MembersModule],
  controllers: [PdiController],
  providers: [
    {
      provide: PDI_GOAL_REPOSITORY,
      useClass: PrismaPdiGoalRepository,
    },
    ListPdiGoalsUseCase,
    ListPdiMemberOptionsUseCase,
    CreatePdiGoalUseCase,
    UpdatePdiGoalStatusUseCase,
    DeletePdiGoalUseCase,
  ],
})
export class PdiModule {}
