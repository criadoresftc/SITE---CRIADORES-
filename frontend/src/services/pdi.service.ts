import {
  MemberOption,
  PdiGoal,
  PdiLevel,
  PdiPillar,
  PdiStatus,
} from '@/types/domain';
import { apiRequest } from './api';

export interface CreatePdiGoalPayload {
  title: string;
  description?: string;
  level: PdiLevel;
  pillar: PdiPillar;
  memberId: string;
  dueDate?: string;
  tasks?: string[];
}

export const pdiService = {
  list(filters?: {
    level?: PdiLevel;
    status?: PdiStatus;
    pillar?: PdiPillar;
  }): Promise<PdiGoal[]> {
    const params = new URLSearchParams();
    if (filters?.level) params.set('level', filters.level);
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

  addTask(goalId: string, title: string): Promise<PdiGoal> {
    return apiRequest<PdiGoal>(`/pdi/${goalId}/tasks`, {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
  },

  toggleTask(
    goalId: string,
    taskId: string,
    isCompleted: boolean,
  ): Promise<PdiGoal> {
    return apiRequest<PdiGoal>(`/pdi/${goalId}/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ isCompleted }),
    });
  },

  removeTask(goalId: string, taskId: string): Promise<PdiGoal> {
    return apiRequest<PdiGoal>(`/pdi/${goalId}/tasks/${taskId}`, {
      method: 'DELETE',
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest<void>(`/pdi/${id}`, {
      method: 'DELETE',
    });
  },
};
