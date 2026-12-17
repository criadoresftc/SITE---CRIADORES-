import { Email } from './email.vo';
import { MemberRole } from './member-role.enum';

export interface MemberProps {
  id: string;
  name: string;
  email: Email;
  passwordHash: string;
  role: MemberRole;
  department: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicMemberView {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  department: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Member {
  private constructor(private readonly props: MemberProps) {}

  static reconstitute(props: MemberProps): Member {
    return new Member(props);
  }

  static createNew(params: {
    name: string;
    email: string;
    passwordHash: string;
    role: MemberRole;
    department?: string | null;
  }): Omit<MemberProps, 'id' | 'createdAt' | 'updatedAt'> {
    const cleanName = params.name.trim();
    if (cleanName.length < 2) {
      throw new Error('O nome do membro deve ter pelo menos 2 caracteres.');
    }

    const email = Email.create(params.email);
    const cleanDepartment = params.department?.trim() || null;

    return {
      name: cleanName,
      email,
      passwordHash: params.passwordHash,
      role: params.role,
      department: cleanDepartment,
      isActive: true,
    };
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get email(): string {
    return this.props.email.getValue();
  }

  get passwordHash(): string {
    return this.props.passwordHash;
  }

  get role(): MemberRole {
    return this.props.role;
  }

  get department(): string | null {
    return this.props.department;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  toPublicView(): PublicMemberView {
    return {
      id: this.props.id,
      name: this.props.name,
      email: this.props.email.getValue(),
      role: this.props.role,
      department: this.props.department,
      isActive: this.props.isActive,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}
