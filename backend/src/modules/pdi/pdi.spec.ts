import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { AuthenticatedUser } from '../auth/domain/auth.types';
import { Email } from '../members/domain/email.vo';
import { Member } from '../members/domain/member.entity';
import { MemberRole } from '../members/domain/member-role.enum';
import {
  CreateMemberPersistenceInput,
  MemberOption,
  MemberRepository,
} from '../members/domain/member.repository';
import {
  CreatePdiGoalUseCase,
  DeletePdiGoalUseCase,
  ListPdiGoalsUseCase,
  UpdatePdiGoalStatusUseCase,
} from './application/pdi.use-cases';
import { PdiGoal } from './domain/pdi-goal.entity';
import {
  CreatePdiGoalPersistenceInput,
  ListPdiGoalsFilter,
  PdiGoalRepository,
} from './domain/pdi-goal.repository';
import { PdiLevel, PdiPillar, PdiStatus } from './domain/pdi.enums';

class InMemoryPdiGoalRepo implements PdiGoalRepository {
  private readonly items = new Map<string, PdiGoal>();

  async findAll(filter: ListPdiGoalsFilter): Promise<PdiGoal[]> {
    return Array.from(this.items.values()).filter((goal) => {
      const json = goal.toJSON();
      if (filter.memberId && json.memberId !== filter.memberId) return false;
      if (filter.level && json.level !== filter.level) return false;
      if (filter.status && json.status !== filter.status) return false;
      if (filter.pillar && json.pillar !== filter.pillar) return false;
      return true;
    });
  }

  async findById(id: string): Promise<PdiGoal | null> {
    return this.items.get(id) ?? null;
  }

  async create(data: CreatePdiGoalPersistenceInput): Promise<PdiGoal> {
    const goal = PdiGoal.reconstitute({
      id: `goal-${this.items.size + 1}`,
      title: data.title,
      description: data.description,
      level: data.level,
      pillar: data.pillar,
      status: data.status,
      dueDate: data.dueDate,
      memberId: data.memberId,
      createdById: data.createdById,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    this.items.set(goal.id, goal);
    return goal;
  }

  async updateStatus(id: string, status: PdiStatus): Promise<PdiGoal> {
    const existing = this.items.get(id);
    if (!existing) throw new Error('Not found');
    const json = existing.toJSON();
    const updated = PdiGoal.reconstitute({
      ...json,
      status,
      updatedAt: new Date(),
    });
    this.items.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}

class StubMemberRepo implements MemberRepository {
  private readonly members = new Map<string, Member>();

  seed(member: Member): void {
    this.members.set(member.id, member);
  }

  async findByEmail(email: string): Promise<Member | null> {
    for (const m of this.members.values()) {
      if (m.email === email.trim().toLowerCase()) return m;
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

  async create(_data: CreateMemberPersistenceInput): Promise<Member> {
    throw new Error('Not implemented');
  }

  async update(
    _id: string,
    _data: { name: string; role: MemberRole; department: string | null },
  ): Promise<Member> {
    throw new Error('Not implemented');
  }

  async updateRole(_id: string, _role: MemberRole): Promise<Member> {
    throw new Error('Not implemented');
  }

  async updateStatus(_id: string, _isActive: boolean): Promise<Member> {
    throw new Error('Not implemented');
  }

  async updatePassword(_id: string, _passwordHash: string): Promise<void> {
    throw new Error('Not implemented');
  }
}

function makeActor(id: string, role: MemberRole): AuthenticatedUser {
  return {
    id,
    name: `User ${id}`,
    email: `${id}@criadores21078.com`,
    role,
    department: 'Engenharia',
  };
}

function makeMember(id: string, isActive = true): Member {
  return Member.reconstitute({
    id,
    name: `Membro ${id}`,
    email: Email.create(`${id}@criadores21078.com`),
    passwordHash: 'hash',
    role: MemberRole.MEMBRO,
    department: 'Programação',
    isActive,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

describe('Spec 003 — PDI (Plano de Desenvolvimento Individual)', () => {
  describe('PdiGoal Entity', () => {
    it('valida criação com nível e inicia com status PENDENTE', () => {
      const valid = PdiGoal.validateNew({
        title: 'Aprender NestJS DDD',
        description: 'Implementar um módulo completo seguindo Clean Architecture.',
        level: PdiLevel.MEDIANO,
        pillar: PdiPillar.TECNICO,
        memberId: 'm-1',
        createdById: 'admin-1',
      });

      assert.equal(valid.level, PdiLevel.MEDIANO);
      assert.equal(valid.status, PdiStatus.PENDENTE);
    });

    it('rejeita título com menos de 3 caracteres', () => {
      assert.throws(() =>
        PdiGoal.validateNew({
          title: 'Oi',
          description: 'Descrição válida para a tarefa.',
          level: PdiLevel.INICIANTE,
          pillar: PdiPillar.TECNICO,
          memberId: 'm-1',
          createdById: 'admin-1',
        }),
      );
    });
  });

  describe('CreatePdiGoalUseCase', () => {
    it('cria tarefa de PDI para membro ativo com nível especificado', async () => {
      const pdiRepo = new InMemoryPdiGoalRepo();
      const memberRepo = new StubMemberRepo();
      memberRepo.seed(makeMember('m-1', true));

      const useCase = new CreatePdiGoalUseCase(pdiRepo, memberRepo);
      const created = await useCase.execute({
        actor: makeActor('gestor-1', MemberRole.GESTOR),
        title: 'Dominar React Hook Form + Zod',
        description: 'Refatorar formulários com validação tipada.',
        level: PdiLevel.AVANCADO,
        pillar: PdiPillar.TECNICO,
        memberId: 'm-1',
      });

      assert.equal(created.level, PdiLevel.AVANCADO);
      assert.equal(created.status, PdiStatus.PENDENTE);
      assert.equal(created.memberId, 'm-1');
    });

    it('rejeita criação quando o membro destino está inativo', async () => {
      const pdiRepo = new InMemoryPdiGoalRepo();
      const memberRepo = new StubMemberRepo();
      memberRepo.seed(makeMember('m-inativo', false));

      const useCase = new CreatePdiGoalUseCase(pdiRepo, memberRepo);
      await assert.rejects(
        () =>
          useCase.execute({
            actor: makeActor('admin-1', MemberRole.ADMIN),
            title: 'Tarefa teste',
            description: 'Descrição teste válida.',
            level: PdiLevel.INICIANTE,
            pillar: PdiPillar.GESTAO,
            memberId: 'm-inativo',
          }),
        NotFoundException,
      );
    });
  });

  describe('ListPdiGoalsUseCase (Isolamento RBAC)', () => {
    it('MEMBRO recebe apenas as próprias tarefas; GESTOR recebe todas', async () => {
      const pdiRepo = new InMemoryPdiGoalRepo();
      const memberRepo = new StubMemberRepo();
      memberRepo.seed(makeMember('m-1', true));
      memberRepo.seed(makeMember('m-2', true));

      const createUseCase = new CreatePdiGoalUseCase(pdiRepo, memberRepo);
      await createUseCase.execute({
        actor: makeActor('admin-1', MemberRole.ADMIN),
        title: 'Tarefa do membro 1',
        description: 'Descrição da tarefa 1.',
        level: PdiLevel.INICIANTE,
        pillar: PdiPillar.TECNICO,
        memberId: 'm-1',
      });
      await createUseCase.execute({
        actor: makeActor('admin-1', MemberRole.ADMIN),
        title: 'Tarefa do membro 2',
        description: 'Descrição da tarefa 2.',
        level: PdiLevel.MEDIANO,
        pillar: PdiPillar.LIDERANCA,
        memberId: 'm-2',
      });

      const listUseCase = new ListPdiGoalsUseCase(pdiRepo);

      const member1Goals = await listUseCase.execute({
        actor: makeActor('m-1', MemberRole.MEMBRO),
      });
      assert.equal(member1Goals.length, 1);
      assert.equal(member1Goals[0].memberId, 'm-1');

      const gestorGoals = await listUseCase.execute({
        actor: makeActor('gestor-1', MemberRole.GESTOR),
      });
      assert.equal(gestorGoals.length, 2);
    });
  });

  describe('UpdatePdiGoalStatusUseCase & DeletePdiGoalUseCase', () => {
    it('permite MEMBRO atualizar sua própria tarefa, mas bloqueia tarefa de outro membro', async () => {
      const pdiRepo = new InMemoryPdiGoalRepo();
      const memberRepo = new StubMemberRepo();
      memberRepo.seed(makeMember('m-1', true));

      const createUseCase = new CreatePdiGoalUseCase(pdiRepo, memberRepo);
      const goal = await createUseCase.execute({
        actor: makeActor('admin-1', MemberRole.ADMIN),
        title: 'Apresentação de pitch',
        description: 'Treinar comunicação técnica para juízes.',
        level: PdiLevel.INICIANTE,
        pillar: PdiPillar.COMUNICACAO,
        memberId: 'm-1',
      });

      const updateStatus = new UpdatePdiGoalStatusUseCase(pdiRepo);

      const updated = await updateStatus.execute({
        actor: makeActor('m-1', MemberRole.MEMBRO),
        goalId: goal.id,
        status: PdiStatus.CONCLUIDO,
      });
      assert.equal(updated.status, PdiStatus.CONCLUIDO);

      await assert.rejects(
        () =>
          updateStatus.execute({
            actor: makeActor('m-outro', MemberRole.MEMBRO),
            goalId: goal.id,
            status: PdiStatus.PENDENTE,
          }),
        ForbiddenException,
      );
    });

    it('remove tarefa existente e lança NotFoundException para tarefa inexistente', async () => {
      const pdiRepo = new InMemoryPdiGoalRepo();
      const memberRepo = new StubMemberRepo();
      memberRepo.seed(makeMember('m-1', true));

      const createUseCase = new CreatePdiGoalUseCase(pdiRepo, memberRepo);
      const goal = await createUseCase.execute({
        actor: makeActor('admin-1', MemberRole.ADMIN),
        title: 'Tarefa removível',
        description: 'Será removida no teste.',
        level: PdiLevel.MEDIANO,
        pillar: PdiPillar.GESTAO,
        memberId: 'm-1',
      });

      const deleteUseCase = new DeletePdiGoalUseCase(pdiRepo);
      await deleteUseCase.execute(goal.id);

      await assert.rejects(
        () => deleteUseCase.execute(goal.id),
        NotFoundException,
      );
    });
  });
});
