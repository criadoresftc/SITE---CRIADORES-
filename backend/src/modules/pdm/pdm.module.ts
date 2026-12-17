import { Module } from '@nestjs/common';
import { MembersModule } from '../members/members.module';
import {
  CreatePdmGoalUseCase,
  DeletePdmGoalUseCase,
  ListPdmGoalsUseCase,
  ListPdmMemberOptionsUseCase,
  UpdatePdmGoalStatusUseCase,
} from './application/pdm.use-cases';
import { PDM_GOAL_REPOSITORY } from './domain/pdm-goal.repository';
import { PrismaPdmGoalRepository } from './infrastructure/prisma-pdm-goal.repository';
import { PdmController } from './presentation/pdm.controller';

@Module({
  imports: [MembersModule],
  controllers: [PdmController],
  providers: [
    {
      provide: PDM_GOAL_REPOSITORY,
      useClass: PrismaPdmGoalRepository,
    },
    ListPdmGoalsUseCase,
    ListPdmMemberOptionsUseCase,
    CreatePdmGoalUseCase,
    UpdatePdmGoalStatusUseCase,
    DeletePdmGoalUseCase,
  ],
})
export class PdmModule {}
