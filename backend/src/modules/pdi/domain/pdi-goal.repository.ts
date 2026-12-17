import { PdiGoal } from './pdi-goal.entity';
import { PdiPillar, PdiStatus } from './pdi.enums';

export const PDI_GOAL_REPOSITORY = Symbol('PDI_GOAL_REPOSITORY');

export interface CreatePdiGoalPersistenceInput {
  title: string;
  description: string;
  pillar: PdiPillar;
  status: PdiStatus;
  dueDate: Date | null;
  memberId: string;
  createdById: string;
}

export interface ListPdiGoalsFilter {
  memberId?: string;
  status?: PdiStatus;
  pillar?: PdiPillar;
}

export interface PdiGoalRepository {
  findAll(filter: ListPdiGoalsFilter): Promise<PdiGoal[]>;
  findById(id: string): Promise<PdiGoal | null>;
  create(data: CreatePdiGoalPersistenceInput): Promise<PdiGoal>;
  updateStatus(id: string, status: PdiStatus): Promise<PdiGoal>;
  delete(id: string): Promise<void>;
}
