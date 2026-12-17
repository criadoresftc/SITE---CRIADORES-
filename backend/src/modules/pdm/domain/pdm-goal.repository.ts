import { PdmGoal } from './pdm-goal.entity';
import { PdmPillar, PdmStatus } from './pdm.enums';

export const PDM_GOAL_REPOSITORY = Symbol('PDM_GOAL_REPOSITORY');

export interface CreatePdmGoalPersistenceInput {
  title: string;
  description: string;
  pillar: PdmPillar;
  status: PdmStatus;
  dueDate: Date | null;
  memberId: string;
  createdById: string;
}

export interface ListPdmGoalsFilter {
  memberId?: string;
  status?: PdmStatus;
  pillar?: PdmPillar;
}

export interface PdmGoalRepository {
  findAll(filter: ListPdmGoalsFilter): Promise<PdmGoal[]>;
  findById(id: string): Promise<PdmGoal | null>;
  create(data: CreatePdmGoalPersistenceInput): Promise<PdmGoal>;
  updateStatus(id: string, status: PdmStatus): Promise<PdmGoal>;
  delete(id: string): Promise<void>;
}
