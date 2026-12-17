import { Member, MemberRole } from '@/types/domain';
import { apiRequest } from './api';

export interface CreateMemberPayload {
  name: string;
  email: string;
  password: string;
  role: MemberRole;
  department?: string;
}

export interface UpdateMemberPayload {
  name: string;
  role: MemberRole;
  department?: string;
}

export const membersService = {
  list(): Promise<Member[]> {
    return apiRequest<Member[]>('/members');
  },

  create(payload: CreateMemberPayload): Promise<Member> {
    return apiRequest<Member>('/members', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(id: string, payload: UpdateMemberPayload): Promise<Member> {
    return apiRequest<Member>(`/members/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  updateRole(id: string, role: MemberRole): Promise<Member> {
    return apiRequest<Member>(`/members/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  },

  updateStatus(id: string, isActive: boolean): Promise<Member> {
    return apiRequest<Member>(`/members/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  },
};
