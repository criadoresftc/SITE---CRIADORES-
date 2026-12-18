import { Injectable } from '@nestjs/common';
import { Member as PrismaMember, MemberRole as PrismaRole } from '@prisma/client';
import { PrismaService } from '../../../shared/infrastructure/prisma.module';
import { Email } from '../domain/email.vo';
import { Member } from '../domain/member.entity';
import { MemberRole } from '../domain/member-role.enum';
import {
  CreateMemberPersistenceInput,
  MemberOption,
  MemberRepository,
  UpdateMemberPersistenceInput,
} from '../domain/member.repository';

@Injectable()
export class PrismaMemberRepository implements MemberRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDomain(record: PrismaMember): Member {
    return Member.reconstitute({
      id: record.id,
      name: record.name,
      email: Email.create(record.email),
      passwordHash: record.passwordHash,
      role: record.role as unknown as MemberRole,
      department: record.department,
      isActive: record.isActive,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  async findByEmail(email: string): Promise<Member | null> {
    const record = await this.prisma.member.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    return record ? this.toDomain(record) : null;
  }

  async findById(id: string): Promise<Member | null> {
    const record = await this.prisma.member.findUnique({ where: { id } });
    return record ? this.toDomain(record) : null;
  }

  async findAll(): Promise<Member[]> {
    const records = await this.prisma.member.findMany({
      orderBy: [{ createdAt: 'desc' }],
    });
    return records.map((record) => this.toDomain(record));
  }

  async findActiveOptions(): Promise<MemberOption[]> {
    const records = await this.prisma.member.findMany({
      where: {
        isActive: true,
        role: { not: PrismaRole.ADMIN },
      },
      select: {
        id: true,
        name: true,
        department: true,
        role: true,
      },
      orderBy: { name: 'asc' },
    });

    return records.map((record) => ({
      id: record.id,
      name: record.name,
      department: record.department,
      role: record.role as unknown as MemberRole,
    }));
  }

  async create(data: CreateMemberPersistenceInput): Promise<Member> {
    const record = await this.prisma.member.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: data.role as unknown as PrismaRole,
        department: data.department,
        isActive: data.isActive,
      },
    });
    return this.toDomain(record);
  }

  async update(
    id: string,
    data: UpdateMemberPersistenceInput,
  ): Promise<Member> {
    const record = await this.prisma.member.update({
      where: { id },
      data: {
        name: data.name,
        role: data.role as unknown as PrismaRole,
        department: data.department,
      },
    });
    return this.toDomain(record);
  }

  async updateRole(id: string, role: MemberRole): Promise<Member> {
    const record = await this.prisma.member.update({
      where: { id },
      data: { role: role as unknown as PrismaRole },
    });
    return this.toDomain(record);
  }

  async updateStatus(id: string, isActive: boolean): Promise<Member> {
    const record = await this.prisma.member.update({
      where: { id },
      data: { isActive },
    });
    return this.toDomain(record);
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.prisma.member.update({
      where: { id },
      data: { passwordHash },
    });
  }
}
