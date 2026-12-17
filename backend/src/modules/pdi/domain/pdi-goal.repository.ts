import { PdiGoal } from './pdi-goal.entity';
import { PdiLevel, PdiPillar, PdiStatus } from './pdi.enums';

export const PDI_GOAL_REPOSITORY = Symbol('PDI_GOAL_REPOSITORY');

export interface CreatePdiGoalPersistenceInput {
  title: string;
  description: string;
  level: PdiLevel;
  pillar: PdiPillar;
  status: PdiStatus;
  dueDate: Date | null;
  memberId: string;
  createdById: string;
  tasks: string[];
}

export interface ListPdiGoalsFilter {
  memberId?: string;
  level?: PdiLevel;
  status?: PdiStatus;
  pillar?: PdiPillar;
}

export interface PdiGoalRepository {
  findAll(filter: ListPdiGoalsFilter): Promise<PdiGoal[]>;
  findById(id: string): Promise<PdiGoal | null>;
  create(data: CreatePdiGoalPersistenceInput): Promise<PdiGoal>;
  updateStatus(id: string, status: PdiStatus): Promise<PdiGoal>;
  addTask(goalId: string, title: string): Promise<PdiGoal>;
  toggleTask(
    goalId: string,
    taskId: string,
    isCompleted: boolean,
  ): Promise<PdiGoal>;
  removeTask(goalId: string, taskId: string): Promise<PdiGoal>;
  delete(id: string): Promise<void>;
}
