import { Injectable } from '@nestjs/common';
import {
  PdiLevel as PrismaLevel,
  PdiPillar as PrismaPillar,
  PdiStatus as PrismaStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../../../shared/infrastructure/prisma.module';
import { PdiGoal } from '../domain/pdi-goal.entity';
import { PdiLevel, PdiPillar, PdiStatus } from '../domain/pdi.enums';
import {
  CreatePdiGoalPersistenceInput,
  ListPdiGoalsFilter,
  PdiGoalRepository,
} from '../domain/pdi-goal.repository';

const goalInclude = {
  member: { select: { id: true, name: true, department: true } },
  createdBy: { select: { id: true, name: true, department: true } },
  tasks: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] },
} satisfies Prisma.PdiGoalInclude;

type PdiGoalWithRelations = Prisma.PdiGoalGetPayload<{
  include: typeof goalInclude;
}>;

@Injectable()
export class PrismaPdiGoalRepository implements PdiGoalRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDomain(record: PdiGoalWithRelations): PdiGoal {
    return PdiGoal.reconstitute({
      id: record.id,
      title: record.title,
      description: record.description,
      level: record.level as unknown as PdiLevel,
      pillar: record.pillar as unknown as PdiPillar,
      status: record.status as unknown as PdiStatus,
      dueDate: record.dueDate,
      memberId: record.memberId,
      createdById: record.createdById,
      member: record.member,
      createdBy: record.createdBy,
      tasks: record.tasks.map((task) => ({
        id: task.id,
        title: task.title,
        isCompleted: task.isCompleted,
        order: task.order,
        goalId: task.goalId,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
      })),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  private async recalculateAndReload(goalId: string): Promise<PdiGoal> {
    const tasks = await this.prisma.pdiTask.findMany({
      where: { goalId },
      select: { isCompleted: true },
    });
    const nextStatus = PdiGoal.computeStatusFromTasks(tasks);
    const updated = await this.prisma.pdiGoal.update({
      where: { id: goalId },
      data: { status: nextStatus as unknown as PrismaStatus },
      include: goalInclude,
    });
    return this.toDomain(updated);
  }

  async findAll(filter: ListPdiGoalsFilter): Promise<PdiGoal[]> {
    const records = await this.prisma.pdiGoal.findMany({
      where: {
        ...(filter.memberId ? { memberId: filter.memberId } : {}),
        ...(filter.level
          ? { level: filter.level as unknown as PrismaLevel }
          : {}),
        ...(filter.status
          ? { status: filter.status as unknown as PrismaStatus }
          : {}),
        ...(filter.pillar
          ? { pillar: filter.pillar as unknown as PrismaPillar }
          : {}),
      },
      include: goalInclude,
      orderBy: [{ createdAt: 'desc' }],
    });

    return records.map((record) => this.toDomain(record));
  }

  async findById(id: string): Promise<PdiGoal | null> {
    const record = await this.prisma.pdiGoal.findUnique({
      where: { id },
      include: goalInclude,
    });
    return record ? this.toDomain(record) : null;
  }

  async create(data: CreatePdiGoalPersistenceInput): Promise<PdiGoal> {
    const record = await this.prisma.pdiGoal.create({
      data: {
        title: data.title,
        description: data.description,
        level: data.level as unknown as PrismaLevel,
        pillar: data.pillar as unknown as PrismaPillar,
        status: data.status as unknown as PrismaStatus,
        dueDate: data.dueDate,
        memberId: data.memberId,
        createdById: data.createdById,
        tasks:
          data.tasks.length > 0
            ? {
                create: data.tasks.map((taskTitle, index) => ({
                  title: taskTitle,
                  order: index,
                })),
              }
            : undefined,
      },
      include: goalInclude,
    });

    return this.toDomain(record);
  }

  async updateStatus(id: string, status: PdiStatus): Promise<PdiGoal> {
    const record = await this.prisma.pdiGoal.update({
      where: { id },
      data: { status: status as unknown as PrismaStatus },
      include: goalInclude,
    });
    return this.toDomain(record);
  }

  async addTask(goalId: string, title: string): Promise<PdiGoal> {
    const currentCount = await this.prisma.pdiTask.count({ where: { goalId } });
    await this.prisma.pdiTask.create({
      data: {
        goalId,
        title,
        order: currentCount,
      },
    });
    return this.recalculateAndReload(goalId);
  }

  async toggleTask(
    goalId: string,
    taskId: string,
    isCompleted: boolean,
  ): Promise<PdiGoal> {
    await this.prisma.pdiTask.update({
      where: { id: taskId },
      data: { isCompleted },
    });
    return this.recalculateAndReload(goalId);
  }

  async removeTask(goalId: string, taskId: string): Promise<PdiGoal> {
    await this.prisma.pdiTask.delete({ where: { id: taskId } });
    return this.recalculateAndReload(goalId);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.pdiGoal.delete({ where: { id } });
  }
}
