import { Injectable } from '@nestjs/common';
import {
  PdmPillar as PrismaPillar,
  PdmStatus as PrismaStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../../../shared/infrastructure/prisma.module';
import { PdmGoal } from '../domain/pdm-goal.entity';
import { PdmPillar, PdmStatus } from '../domain/pdm.enums';
import {
  CreatePdmGoalPersistenceInput,
  ListPdmGoalsFilter,
  PdmGoalRepository,
} from '../domain/pdm-goal.repository';

type PdmGoalWithRelations = Prisma.PdmGoalGetPayload<{
  include: {
    member: { select: { id: true; name: true; department: true } };
    createdBy: { select: { id: true; name: true; department: true } };
  };
}>;

const goalInclude = {
  member: { select: { id: true, name: true, department: true } },
  createdBy: { select: { id: true, name: true, department: true } },
} satisfies Prisma.PdmGoalInclude;

@Injectable()
export class PrismaPdmGoalRepository implements PdmGoalRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDomain(record: PdmGoalWithRelations): PdmGoal {
    return PdmGoal.reconstitute({
      id: record.id,
      title: record.title,
      description: record.description,
      pillar: record.pillar as unknown as PdmPillar,
      status: record.status as unknown as PdmStatus,
      dueDate: record.dueDate,
      memberId: record.memberId,
      createdById: record.createdById,
      member: record.member,
      createdBy: record.createdBy,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  async findAll(filter: ListPdmGoalsFilter): Promise<PdmGoal[]> {
    const records = await this.prisma.pdmGoal.findMany({
      where: {
        ...(filter.memberId ? { memberId: filter.memberId } : {}),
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

  async findById(id: string): Promise<PdmGoal | null> {
    const record = await this.prisma.pdmGoal.findUnique({
      where: { id },
      include: goalInclude,
    });
    return record ? this.toDomain(record) : null;
  }

  async create(data: CreatePdmGoalPersistenceInput): Promise<PdmGoal> {
    const record = await this.prisma.pdmGoal.create({
      data: {
        title: data.title,
        description: data.description,
        pillar: data.pillar as unknown as PrismaPillar,
        status: data.status as unknown as PrismaStatus,
        dueDate: data.dueDate,
        memberId: data.memberId,
        createdById: data.createdById,
      },
      include: goalInclude,
    });

    return this.toDomain(record);
  }

  async updateStatus(id: string, status: PdmStatus): Promise<PdmGoal> {
    const record = await this.prisma.pdmGoal.update({
      where: { id },
      data: { status: status as unknown as PrismaStatus },
      include: goalInclude,
    });
    return this.toDomain(record);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.pdmGoal.delete({ where: { id } });
  }
}
