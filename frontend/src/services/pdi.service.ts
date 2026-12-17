import { MemberOption, PdiGoal, PdiPillar, PdiStatus } from '@/types/domain';
import { apiRequest } from './api';

export interface CreatePdiGoalPayload {
  title: string;
  description: string;
  pillar: PdiPillar;
  memberId: string;
  dueDate?: string;
}

export const pdiService = {
  list(filters?: { status?: PdiStatus; pillar?: PdiPillar }): Promise<PdiGoal[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.set('status', filters.status);
    if (filters?.pillar) params.set('pillar', filters.pillar);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiRequest<PdiGoal[]>(`/pdi${query}`);
  },

  memberOptions(): Promise<MemberOption[]> {
    return apiRequest<MemberOption[]>('/pdi/members-options');
  },

  create(payload: CreatePdiGoalPayload): Promise<PdiGoal> {
    return apiRequest<PdiGoal>('/pdi', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateStatus(id: string, status: PdiStatus): Promise<PdiGoal> {
    return apiRequest<PdiGoal>(`/pdi/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest<void>(`/pdi/${id}`, {
      method: 'DELETE',
    });
  },
};
