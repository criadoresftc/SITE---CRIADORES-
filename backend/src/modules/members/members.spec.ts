import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PasswordHasher } from '../auth/domain/auth.types';
import {
  CreateMemberUseCase,
  ToggleMemberStatusUseCase,
  UpdateMemberRoleUseCase,
  UpdateMemberUseCase,
} from './application/member.use-cases';
import { Email } from './domain/email.vo';
import { Member } from './domain/member.entity';
import { MemberRole } from './domain/member-role.enum';
import {
  CreateMemberPersistenceInput,
  MemberOption,
  MemberRepository,
} from './domain/member.repository';

class InMemoryMemberRepo implements MemberRepository {
  private readonly items = new Map<string, Member>();

  async findByEmail(email: string): Promise<Member | null> {
    const normalized = email.trim().toLowerCase();
    for (const member of this.items.values()) {
      if (member.email === normalized) return member;
    }
    return null;
  }

  async findById(id: string): Promise<Member | null> {
    return this.items.get(id) ?? null;
  }

  async findAll(): Promise<Member[]> {
    return Array.from(this.items.values());
  }

  async findActiveOptions(): Promise<MemberOption[]> {
    return Array.from(this.items.values())
      .filter((m) => m.isActive)
      .map((m) => ({
        id: m.id,
        name: m.name,
        department: m.department,
        role: m.role,
      }));
  }

  async create(data: CreateMemberPersistenceInput): Promise<Member> {
    const member = Member.reconstitute({
      id: `m-${this.items.size + 1}`,
      name: data.name,
      email: Email.create(data.email),
      passwordHash: data.passwordHash,
      role: data.role,
      department: data.department,
      isActive: data.isActive,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    this.items.set(member.id, member);
    return member;
  }

  async update(
    id: string,
    data: { name: string; role: MemberRole; department: string | null },
  ): Promise<Member> {
    const existing = this.items.get(id);
    if (!existing) throw new Error('Not found');
    const updated = Member.reconstitute({
      id: existing.id,
      name: data.name,
      email: Email.create(existing.email),
      passwordHash: existing.passwordHash,
      role: data.role,
      department: data.department,
      isActive: existing.isActive,
      createdAt: existing.createdAt,
      updatedAt: new Date(),
    });
    this.items.set(id, updated);
    return updated;
  }

  async updateRole(id: string, role: MemberRole): Promise<Member> {
    const existing = this.items.get(id);
    if (!existing) throw new Error('Not found');
    const updated = Member.reconstitute({
      id: existing.id,
      name: existing.name,
      email: Email.create(existing.email),
      passwordHash: existing.passwordHash,
      role,
      department: existing.department,
      isActive: existing.isActive,
      createdAt: existing.createdAt,
      updatedAt: new Date(),
    });
    this.items.set(id, updated);
    return updated;
  }

  async updateStatus(id: string, isActive: boolean): Promise<Member> {
    const existing = this.items.get(id);
    if (!existing) throw new Error('Not found');
    const updated = Member.reconstitute({
      id: existing.id,
      name: existing.name,
      email: Email.create(existing.email),
      passwordHash: existing.passwordHash,
      role: existing.role,
      department: existing.department,
      isActive,
      createdAt: existing.createdAt,
      updatedAt: new Date(),
    });
    this.items.set(id, updated);
    return updated;
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    const existing = this.items.get(id);
    if (!existing) throw new Error('Not found');
    const updated = Member.reconstitute({
      id: existing.id,
      name: existing.name,
      email: Email.create(existing.email),
      passwordHash,
      role: existing.role,
      department: existing.department,
      isActive: existing.isActive,
      createdAt: existing.createdAt,
      updatedAt: new Date(),
    });
    this.items.set(id, updated);
  }
}

class StubPasswordHasher implements PasswordHasher {
  async hash(plainText: string): Promise<string> {
    return `hash:${plainText}`;
  }

  async compare(plainText: string, hash: string): Promise<boolean> {
    return hash === `hash:${plainText}`;
  }
}

describe('Spec 002 — Gestão e Cadastro de Membros', () => {
  describe('Email Value Object', () => {
    it('normaliza e-mail em minúsculas e remove espaços', () => {
      const email = Email.create('  Maria.Souza@Criadores21078.COM  ');
      assert.equal(email.getValue(), 'maria.souza@criadores21078.com');
    });

    it('rejeita e-mail com formato inválido', () => {
      assert.throws(() => Email.create('invalido-sem-arroba'));
    });
  });

  describe('CreateMemberUseCase', () => {
    it('cadastra membro válido sem expor passwordHash', async () => {
      const repo = new InMemoryMemberRepo();
      const useCase = new CreateMemberUseCase(repo, new StubPasswordHasher());

      const created = await useCase.execute({
        name: 'Maria Souza',
        email: 'MARIA@criadores21078.com',
        password: 'Senha@123',
        role: MemberRole.GESTOR,
        department: 'Programação',
      });

      assert.equal(created.name, 'Maria Souza');
      assert.equal(created.email, 'maria@criadores21078.com');
      assert.equal(created.role, MemberRole.GESTOR);
      assert.equal('passwordHash' in created, false);
    });

    it('impede cadastro de e-mail duplicado com ConflictException', async () => {
      const repo = new InMemoryMemberRepo();
      const useCase = new CreateMemberUseCase(repo, new StubPasswordHasher());

      await useCase.execute({
        name: 'Maria Souza',
        email: 'maria@criadores21078.com',
        password: 'Senha@123',
        role: MemberRole.MEMBRO,
      });

      await assert.rejects(
        () =>
          useCase.execute({
            name: 'Outra Maria',
            email: 'MARIA@criadores21078.com',
            password: 'Senha@456',
            role: MemberRole.MEMBRO,
          }),
        ConflictException,
      );
    });
  });

  describe('UpdateMemberRoleUseCase', () => {
    it('bloqueia o próprio ADMIN de remover seu papel de ADMIN', async () => {
      const repo = new InMemoryMemberRepo();
      const createUseCase = new CreateMemberUseCase(
        repo,
        new StubPasswordHasher(),
      );
      const admin = await createUseCase.execute({
        name: 'Admin',
        email: 'admin@criadores21078.com',
        password: 'Admin@21078',
        role: MemberRole.ADMIN,
      });

      const roleUseCase = new UpdateMemberRoleUseCase(repo);
      await assert.rejects(
        () =>
          roleUseCase.execute({
            targetMemberId: admin.id,
            actorId: admin.id,
            role: MemberRole.GESTOR,
          }),
        BadRequestException,
      );
    });

    it('retorna NotFoundException para membro inexistente', async () => {
      const repo = new InMemoryMemberRepo();
      const roleUseCase = new UpdateMemberRoleUseCase(repo);

      await assert.rejects(
        () =>
          roleUseCase.execute({
            targetMemberId: 'inexistente',
            actorId: 'admin-1',
            role: MemberRole.GESTOR,
          }),
        NotFoundException,
      );
    });
  });

  describe('ToggleMemberStatusUseCase', () => {
    it('bloqueia o próprio ADMIN de desativar a própria conta', async () => {
      const repo = new InMemoryMemberRepo();
      const createUseCase = new CreateMemberUseCase(
        repo,
        new StubPasswordHasher(),
      );
      const admin = await createUseCase.execute({
        name: 'Admin',
        email: 'admin@criadores21078.com',
        password: 'Admin@21078',
        role: MemberRole.ADMIN,
      });

      const statusUseCase = new ToggleMemberStatusUseCase(repo);
      await assert.rejects(
        () =>
          statusUseCase.execute({
            targetMemberId: admin.id,
            actorId: admin.id,
            isActive: false,
          }),
        BadRequestException,
      );
    });

    it('permite desativar e reativar outro membro', async () => {
      const repo = new InMemoryMemberRepo();
      const createUseCase = new CreateMemberUseCase(
        repo,
        new StubPasswordHasher(),
      );
      const member = await createUseCase.execute({
        name: 'João',
        email: 'joao@criadores21078.com',
        password: 'Joao@123',
        role: MemberRole.MEMBRO,
      });

      const statusUseCase = new ToggleMemberStatusUseCase(repo);
      const deactivated = await statusUseCase.execute({
        targetMemberId: member.id,
        actorId: 'admin-id',
        isActive: false,
      });
      assert.equal(deactivated.isActive, false);

      const reactivated = await statusUseCase.execute({
        targetMemberId: member.id,
        actorId: 'admin-id',
        isActive: true,
      });
      assert.equal(reactivated.isActive, true);
    });
  });

  describe('UpdateMemberUseCase', () => {
    it('atualiza nome, área e papel de um membro existente', async () => {
      const repo = new InMemoryMemberRepo();
      const createUseCase = new CreateMemberUseCase(
        repo,
        new StubPasswordHasher(),
      );
      const member = await createUseCase.execute({
        name: 'Lucas Lima',
        email: 'lucas@criadores21078.com',
        password: 'Lucas@123',
        role: MemberRole.MEMBRO,
        department: 'Mecânica',
      });

      const updateUseCase = new UpdateMemberUseCase(repo);
      const updated = await updateUseCase.execute({
        targetMemberId: member.id,
        actorId: 'admin-id',
        name: 'Lucas Lima Silva',
        role: MemberRole.GESTOR,
        department: 'Engenharia',
      });

      assert.equal(updated.name, 'Lucas Lima Silva');
      assert.equal(updated.role, MemberRole.GESTOR);
      assert.equal(updated.department, 'Engenharia');
    });
  });
});
