import { MemberOption, PdmGoal, PdmPillar, PdmStatus } from '@/types/domain';
import { apiRequest } from './api';

export interface CreatePdmGoalPayload {
  title: string;
  description: string;
  pillar: PdmPillar;
  memberId: string;
  dueDate?: string;
}

export const pdmService = {
  list(filters?: { status?: PdmStatus; pillar?: PdmPillar }): Promise<PdmGoal[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.set('status', filters.status);
    if (filters?.pillar) params.set('pillar', filters.pillar);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiRequest<PdmGoal[]>(`/pdm${query}`);
  },

  memberOptions(): Promise<MemberOption[]> {
    return apiRequest<MemberOption[]>('/pdm/members-options');
  },

  create(payload: CreatePdmGoalPayload): Promise<PdmGoal> {
    return apiRequest<PdmGoal>('/pdm', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateStatus(id: string, status: PdmStatus): Promise<PdmGoal> {
    return apiRequest<PdmGoal>(`/pdm/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest<void>(`/pdm/${id}`, {
      method: 'DELETE',
    });
  },
};
