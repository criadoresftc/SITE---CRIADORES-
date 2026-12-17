import { Module } from '@nestjs/common';
import { MembersModule } from '../members/members.module';
import {
  AddPdiTaskUseCase,
  CreatePdiGoalUseCase,
  DeletePdiGoalUseCase,
  ListPdiGoalsUseCase,
  ListPdiMemberOptionsUseCase,
  RemovePdiTaskUseCase,
  TogglePdiTaskUseCase,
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
    AddPdiTaskUseCase,
    TogglePdiTaskUseCase,
    RemovePdiTaskUseCase,
    DeletePdiGoalUseCase,
  ],
})
export class PdiModule {}
