import { MemberRole } from '../../members/domain/member-role.enum';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  department: string | null;
}

export const PASSWORD_HASHER = Symbol('PASSWORD_HASHER');

export interface PasswordHasher {
  hash(plainText: string): Promise<string>;
  compare(plainText: string, hash: string): Promise<boolean>;
}
