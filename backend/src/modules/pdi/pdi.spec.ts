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
  AddPdiTaskUseCase,
  CreatePdiGoalUseCase,
  DeletePdiGoalUseCase,
  ListPdiGoalsUseCase,
  RemovePdiTaskUseCase,
  TogglePdiTaskUseCase,
  UpdatePdiGoalStatusUseCase,
} from './application/pdi.use-cases';
import { PdiGoal, PdiTaskProps } from './domain/pdi-goal.entity';
import {
  CreatePdiGoalPersistenceInput,
  ListPdiGoalsFilter,
  PdiGoalRepository,
} from './domain/pdi-goal.repository';
import { PdiLevel, PdiPillar, PdiStatus } from './domain/pdi.enums';

class InMemoryPdiGoalRepo implements PdiGoalRepository {
  private readonly items = new Map<string, PdiGoal>();
  private taskCounter = 0;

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
    const goalId = `goal-${this.items.size + 1}`;
    const tasks: PdiTaskProps[] = data.tasks.map((title, index) => ({
      id: `task-${++this.taskCounter}`,
      title,
      isCompleted: false,
      order: index,
      goalId,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
    const goal = PdiGoal.reconstitute({
      id: goalId,
      title: data.title,
      description: data.description,
      level: data.level,
      pillar: data.pillar,
      status: data.status,
      dueDate: data.dueDate,
      memberId: data.memberId,
      createdById: data.createdById,
      tasks,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    this.items.set(goal.id, goal);
    return goal;
  }

  async updateStatus(id: string, status: PdiStatus): Promise<PdiGoal> {
    const existing = this.items.get(id);
    if (!existing) throw new Error('Not found');
    const updated = PdiGoal.reconstitute({
      ...existing.toJSON(),
      status,
      updatedAt: new Date(),
    });
    this.items.set(id, updated);
    return updated;
  }

  async addTask(goalId: string, title: string): Promise<PdiGoal> {
    const existing = this.items.get(goalId);
    if (!existing) throw new Error('Not found');
    const json = existing.toJSON();
    const tasks: PdiTaskProps[] = [
      ...json.tasks,
      {
        id: `task-${++this.taskCounter}`,
        title,
        isCompleted: false,
        order: json.tasks.length,
        goalId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
    const updated = PdiGoal.reconstitute({
      ...json,
      tasks,
      status: PdiGoal.computeStatusFromTasks(tasks),
      updatedAt: new Date(),
    });
    this.items.set(goalId, updated);
    return updated;
  }

  async toggleTask(
    goalId: string,
    taskId: string,
    isCompleted: boolean,
  ): Promise<PdiGoal> {
    const existing = this.items.get(goalId);
    if (!existing) throw new Error('Not found');
    const json = existing.toJSON();
    const tasks = json.tasks.map((t) =>
      t.id === taskId ? { ...t, isCompleted, updatedAt: new Date() } : t,
    );
    const updated = PdiGoal.reconstitute({
      ...json,
      tasks,
      status: PdiGoal.computeStatusFromTasks(tasks),
      updatedAt: new Date(),
    });
    this.items.set(goalId, updated);
    return updated;
  }

  async removeTask(goalId: string, taskId: string): Promise<PdiGoal> {
    const existing = this.items.get(goalId);
    if (!existing) throw new Error('Not found');
    const json = existing.toJSON();
    const tasks = json.tasks.filter((t) => t.id !== taskId);
    const updated = PdiGoal.reconstitute({
      ...json,
      tasks,
      status: PdiGoal.computeStatusFromTasks(tasks),
      updatedAt: new Date(),
    });
    this.items.set(goalId, updated);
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

describe('Spec 003 — PDI (Metas + Tarefas por Nível)', () => {
  describe('PdiGoal Entity', () => {
    it('valida criação com nível e lista de tarefas iniciando em PENDENTE', () => {
      const valid = PdiGoal.validateNew({
        title: 'Aprender NestJS DDD',
        description: 'Implementar um módulo completo seguindo Clean Architecture.',
        level: PdiLevel.MEDIANO,
        pillar: PdiPillar.TECNICO,
        memberId: 'm-1',
        createdById: 'admin-1',
        tasks: ['Tarefa 1: Domain', 'Tarefa 2: Application'],
      });

      assert.equal(valid.level, PdiLevel.MEDIANO);
      assert.equal(valid.status, PdiStatus.PENDENTE);
      assert.equal(valid.tasks.length, 2);
    });

    it('permite criar meta sem descrição (campo opcional)', () => {
      const valid = PdiGoal.validateNew({
        title: 'Meta sem descrição',
        level: PdiLevel.AVANCADO,
        pillar: PdiPillar.LIDERANCA,
        memberId: 'm-1',
        createdById: 'admin-1',
      });

      assert.equal(valid.description, '');
      assert.equal(valid.level, PdiLevel.AVANCADO);
    });

    it('calcula status automaticamente conforme conclusão das tarefas', () => {
      assert.equal(
        PdiGoal.computeStatusFromTasks([
          { isCompleted: false },
          { isCompleted: false },
        ]),
        PdiStatus.PENDENTE,
      );
      assert.equal(
        PdiGoal.computeStatusFromTasks([
          { isCompleted: true },
          { isCompleted: false },
        ]),
        PdiStatus.EM_ANDAMENTO,
      );
      assert.equal(
        PdiGoal.computeStatusFromTasks([
          { isCompleted: true },
          { isCompleted: true },
        ]),
        PdiStatus.CONCLUIDO,
      );
    });
  });

  describe('CreatePdiGoalUseCase & Tasks CRUD', () => {
    it('cria meta com múltiplas tarefas, adiciona nova e atualiza status ao concluir todas', async () => {
      const pdiRepo = new InMemoryPdiGoalRepo();
      const memberRepo = new StubMemberRepo();
      memberRepo.seed(makeMember('m-1', true));

      const createUseCase = new CreatePdiGoalUseCase(pdiRepo, memberRepo);
      const created = await createUseCase.execute({
        actor: makeActor('gestor-1', MemberRole.GESTOR),
        title: 'Dominar React + shadcn/ui',
        description: 'Construir telas acessíveis com tailwind-variants.',
        level: PdiLevel.INICIANTE,
        pillar: PdiPillar.TECNICO,
        memberId: 'm-1',
        tasks: ['Tarefa 1: Criar Dialog', 'Tarefa 2: Criar Table'],
      });

      assert.equal(created.tasks.length, 2);
      assert.equal(created.status, PdiStatus.PENDENTE);

      const addTask = new AddPdiTaskUseCase(pdiRepo);
      const withThirdTask = await addTask.execute({
        goalId: created.id,
        title: 'Tarefa 3: Exportar PDF',
      });
      assert.equal(withThirdTask.tasks.length, 3);

      const toggleTask = new TogglePdiTaskUseCase(pdiRepo);
      const afterFirstDone = await toggleTask.execute({
        actor: makeActor('m-1', MemberRole.MEMBRO),
        goalId: created.id,
        taskId: withThirdTask.tasks[0].id,
        isCompleted: true,
      });
      assert.equal(afterFirstDone.status, PdiStatus.EM_ANDAMENTO);

      const removeTask = new RemovePdiTaskUseCase(pdiRepo);
      await removeTask.execute({
        goalId: created.id,
        taskId: withThirdTask.tasks[2].id,
      });

      const afterAllDone = await toggleTask.execute({
        actor: makeActor('m-1', MemberRole.MEMBRO),
        goalId: created.id,
        taskId: withThirdTask.tasks[1].id,
        isCompleted: true,
      });
      assert.equal(afterAllDone.status, PdiStatus.CONCLUIDO);
    });

    it('rejeita criação quando membro está inativo', async () => {
      const pdiRepo = new InMemoryPdiGoalRepo();
      const memberRepo = new StubMemberRepo();
      memberRepo.seed(makeMember('m-inativo', false));

      const useCase = new CreatePdiGoalUseCase(pdiRepo, memberRepo);
      await assert.rejects(
        () =>
          useCase.execute({
            actor: makeActor('admin-1', MemberRole.ADMIN),
            title: 'Meta teste',
            description: 'Descrição teste válida.',
            level: PdiLevel.INICIANTE,
            pillar: PdiPillar.GESTAO,
            memberId: 'm-inativo',
          }),
        NotFoundException,
      );
    });
  });

  describe('ListPdiGoalsUseCase & RBAC', () => {
    it('MEMBRO só lista as próprias metas e não pode marcar tarefa de outro membro', async () => {
      const pdiRepo = new InMemoryPdiGoalRepo();
      const memberRepo = new StubMemberRepo();
      memberRepo.seed(makeMember('m-1', true));
      memberRepo.seed(makeMember('m-2', true));

      const createUseCase = new CreatePdiGoalUseCase(pdiRepo, memberRepo);
      const goal1 = await createUseCase.execute({
        actor: makeActor('admin-1', MemberRole.ADMIN),
        title: 'Meta 1',
        description: 'Descrição da meta 1.',
        level: PdiLevel.INICIANTE,
        pillar: PdiPillar.TECNICO,
        memberId: 'm-1',
        tasks: ['Tarefa 1'],
      });
      await createUseCase.execute({
        actor: makeActor('admin-1', MemberRole.ADMIN),
        title: 'Meta 2',
        description: 'Descrição da meta 2.',
        level: PdiLevel.MEDIANO,
        pillar: PdiPillar.LIDERANCA,
        memberId: 'm-2',
      });

      const listUseCase = new ListPdiGoalsUseCase(pdiRepo);
      const member1Goals = await listUseCase.execute({
        actor: makeActor('m-1', MemberRole.MEMBRO),
      });
      assert.equal(member1Goals.length, 1);

      const toggleTask = new TogglePdiTaskUseCase(pdiRepo);
      await assert.rejects(
        () =>
          toggleTask.execute({
            actor: makeActor('m-2', MemberRole.MEMBRO),
            goalId: goal1.id,
            taskId: goal1.tasks[0].id,
            isCompleted: true,
          }),
        ForbiddenException,
      );

      const updateStatus = new UpdatePdiGoalStatusUseCase(pdiRepo);
      await assert.rejects(
        () =>
          updateStatus.execute({
            actor: makeActor('m-2', MemberRole.MEMBRO),
            goalId: goal1.id,
            status: PdiStatus.CONCLUIDO,
          }),
        ForbiddenException,
      );

      const deleteUseCase = new DeletePdiGoalUseCase(pdiRepo);
      await deleteUseCase.execute(goal1.id);
      await assert.rejects(
        () => deleteUseCase.execute(goal1.id),
        NotFoundException,
      );
    });
  });
});
