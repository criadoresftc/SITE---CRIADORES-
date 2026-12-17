import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  BadRequestException,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Email } from '../members/domain/email.vo';
import { Member } from '../members/domain/member.entity';
import { MemberRole } from '../members/domain/member-role.enum';
import {
  CreateMemberPersistenceInput,
  MemberOption,
  MemberRepository,
} from '../members/domain/member.repository';
import { ChangePasswordUseCase } from './application/change-password.use-case';
import { LoginUseCase } from './application/login.use-case';
import { AuthenticatedUser, PasswordHasher } from './domain/auth.types';
import { RolesGuard } from './presentation/auth.guards';

class InMemoryMemberRepository implements MemberRepository {
  private readonly members = new Map<string, Member>();

  seed(member: Member): void {
    this.members.set(member.id, member);
  }

  async findByEmail(email: string): Promise<Member | null> {
    const normalized = email.trim().toLowerCase();
    for (const member of this.members.values()) {
      if (member.email === normalized) return member;
    }
    return null;
  }

  async findById(id: string): Promise<Member | null> {
    return this.members.get(id) ?? null;
  }

  async findAll(): Promise<Member[]> {
    return Array.from(this.members.values());
  }

  async findActiveOptions(): Promise<MemberOption[]> {
    return Array.from(this.members.values())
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
      id: `member-${this.members.size + 1}`,
      name: data.name,
      email: Email.create(data.email),
      passwordHash: data.passwordHash,
      role: data.role,
      department: data.department,
      isActive: data.isActive,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    this.members.set(member.id, member);
    return member;
  }

  async update(
    id: string,
    data: { name: string; role: MemberRole; department: string | null },
  ): Promise<Member> {
    const existing = this.members.get(id);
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
    this.members.set(id, updated);
    return updated;
  }

  async updateRole(id: string, role: MemberRole): Promise<Member> {
    const existing = this.members.get(id);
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
    this.members.set(id, updated);
    return updated;
  }

  async updateStatus(id: string, isActive: boolean): Promise<Member> {
    const existing = this.members.get(id);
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
    this.members.set(id, updated);
    return updated;
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    const existing = this.members.get(id);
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
    this.members.set(id, updated);
  }
}

class FakePasswordHasher implements PasswordHasher {
  async hash(plainText: string): Promise<string> {
    return `hashed:${plainText}`;
  }

  async compare(plainText: string, hash: string): Promise<boolean> {
    return hash === `hashed:${plainText}`;
  }
}

function makeMember(overrides: {
  id: string;
  email: string;
  password: string;
  role: MemberRole;
  isActive?: boolean;
}): Member {
  return Member.reconstitute({
    id: overrides.id,
    name: 'Integrante Teste',
    email: Email.create(overrides.email),
    passwordHash: `hashed:${overrides.password}`,
    role: overrides.role,
    department: 'Engenharia',
    isActive: overrides.isActive ?? true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

function makeExecutionContext(user?: AuthenticatedUser): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

describe('Spec 001 — Auth & RBAC', () => {
  describe('LoginUseCase', () => {
    it('autentica membro ativo com credenciais válidas e gera JWT', async () => {
      const repo = new InMemoryMemberRepository();
      repo.seed(
        makeMember({
          id: 'u-1',
          email: 'admin@criadores21078.com',
          password: 'Admin@21078',
          role: MemberRole.ADMIN,
        }),
      );
      const jwtService = new JwtService({ secret: 'test-secret' });
      const useCase = new LoginUseCase(repo, new FakePasswordHasher(), jwtService);

      const result = await useCase.execute({
        email: 'ADMIN@CRIADORES21078.COM',
        password: 'Admin@21078',
      });

      assert.equal(result.user.email, 'admin@criadores21078.com');
      assert.equal(result.user.role, MemberRole.ADMIN);
      assert.ok(result.accessToken.length > 20);
    });

    it('rejeita senha incorreta com UnauthorizedException', async () => {
      const repo = new InMemoryMemberRepository();
      repo.seed(
        makeMember({
          id: 'u-1',
          email: 'admin@criadores21078.com',
          password: 'Admin@21078',
          role: MemberRole.ADMIN,
        }),
      );
      const useCase = new LoginUseCase(
        repo,
        new FakePasswordHasher(),
        new JwtService({ secret: 'test-secret' }),
      );

      await assert.rejects(
        () =>
          useCase.execute({
            email: 'admin@criadores21078.com',
            password: 'wrong-password',
          }),
        UnauthorizedException,
      );
    });

    it('rejeita membro inativo com UnauthorizedException', async () => {
      const repo = new InMemoryMemberRepository();
      repo.seed(
        makeMember({
          id: 'u-2',
          email: 'inativo@criadores21078.com',
          password: 'Password123',
          role: MemberRole.MEMBRO,
          isActive: false,
        }),
      );
      const useCase = new LoginUseCase(
        repo,
        new FakePasswordHasher(),
        new JwtService({ secret: 'test-secret' }),
      );

      await assert.rejects(
        () =>
          useCase.execute({
            email: 'inativo@criadores21078.com',
            password: 'Password123',
          }),
        UnauthorizedException,
      );
    });
  });

  describe('ChangePasswordUseCase', () => {
    it('atualiza a senha quando a senha atual confere', async () => {
      const repo = new InMemoryMemberRepository();
      repo.seed(
        makeMember({
          id: 'u-3',
          email: 'membro@criadores21078.com',
          password: 'OldPassword1',
          role: MemberRole.MEMBRO,
        }),
      );
      const useCase = new ChangePasswordUseCase(repo, new FakePasswordHasher());

      await useCase.execute({
        memberId: 'u-3',
        currentPassword: 'OldPassword1',
        newPassword: 'NewPassword2',
      });

      const updated = await repo.findById('u-3');
      assert.equal(updated?.passwordHash, 'hashed:NewPassword2');
    });

    it('bloqueia quando a senha atual está errada', async () => {
      const repo = new InMemoryMemberRepository();
      repo.seed(
        makeMember({
          id: 'u-3',
          email: 'membro@criadores21078.com',
          password: 'OldPassword1',
          role: MemberRole.MEMBRO,
        }),
      );
      const useCase = new ChangePasswordUseCase(repo, new FakePasswordHasher());

      await assert.rejects(
        () =>
          useCase.execute({
            memberId: 'u-3',
            currentPassword: 'WrongPassword',
            newPassword: 'NewPassword2',
          }),
        UnauthorizedException,
      );
    });

    it('bloqueia quando a nova senha é igual à senha atual', async () => {
      const repo = new InMemoryMemberRepository();
      repo.seed(
        makeMember({
          id: 'u-3',
          email: 'membro@criadores21078.com',
          password: 'SamePassword1',
          role: MemberRole.MEMBRO,
        }),
      );
      const useCase = new ChangePasswordUseCase(repo, new FakePasswordHasher());

      await assert.rejects(
        () =>
          useCase.execute({
            memberId: 'u-3',
            currentPassword: 'SamePassword1',
            newPassword: 'SamePassword1',
          }),
        BadRequestException,
      );
    });
  });

  describe('RolesGuard (RBAC ADMIN -> GESTOR -> MEMBRO)', () => {
    function makeGuard(requiredRoles: MemberRole[] | undefined): RolesGuard {
      const reflector = {
        getAllAndOverride: () => requiredRoles,
      } as unknown as Reflector;
      return new RolesGuard(reflector);
    }

    it('permite ADMIN em rota exclusiva de ADMIN', () => {
      const guard = makeGuard([MemberRole.ADMIN]);
      const ctx = makeExecutionContext({
        id: '1',
        name: 'Admin',
        email: 'admin@criadores21078.com',
        role: MemberRole.ADMIN,
        department: null,
      });

      assert.equal(guard.canActivate(ctx), true);
    });

    it('bloqueia GESTOR em rota exclusiva de ADMIN com ForbiddenException', () => {
      const guard = makeGuard([MemberRole.ADMIN]);
      const ctx = makeExecutionContext({
        id: '2',
        name: 'Gestor',
        email: 'gestor@criadores21078.com',
        role: MemberRole.GESTOR,
        department: null,
      });

      assert.throws(() => guard.canActivate(ctx), ForbiddenException);
    });

    it('bloqueia MEMBRO em rota de ADMIN/GESTOR com ForbiddenException', () => {
      const guard = makeGuard([MemberRole.ADMIN, MemberRole.GESTOR]);
      const ctx = makeExecutionContext({
        id: '3',
        name: 'Membro',
        email: 'membro@criadores21078.com',
        role: MemberRole.MEMBRO,
        department: null,
      });

      assert.throws(() => guard.canActivate(ctx), ForbiddenException);
    });

    it('permite qualquer usuário autenticado quando a rota não exige papel específico', () => {
      const guard = makeGuard(undefined);
      const ctx = makeExecutionContext({
        id: '3',
        name: 'Membro',
        email: 'membro@criadores21078.com',
        role: MemberRole.MEMBRO,
        department: null,
      });

      assert.equal(guard.canActivate(ctx), true);
    });
  });
});
