import { Member } from './member.entity';
import { MemberRole } from './member-role.enum';

export const MEMBER_REPOSITORY = Symbol('MEMBER_REPOSITORY');

export interface CreateMemberPersistenceInput {
  name: string;
  email: string;
  passwordHash: string;
  role: MemberRole;
  department: string | null;
  isActive: boolean;
}

export interface MemberOption {
  id: string;
  name: string;
  department: string | null;
  role: MemberRole;
}

export interface UpdateMemberPersistenceInput {
  name: string;
  role: MemberRole;
  department: string | null;
}

export interface MemberRepository {
  findByEmail(email: string): Promise<Member | null>;
  findById(id: string): Promise<Member | null>;
  findAll(): Promise<Member[]>;
  findActiveOptions(): Promise<MemberOption[]>;
  create(data: CreateMemberPersistenceInput): Promise<Member>;
  update(id: string, data: UpdateMemberPersistenceInput): Promise<Member>;
  updateRole(id: string, role: MemberRole): Promise<Member>;
  updateStatus(id: string, isActive: boolean): Promise<Member>;
  updatePassword(id: string, passwordHash: string): Promise<void>;
}
