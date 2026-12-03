import {
  Activity,
  Settings,
  Task,
  TaskFormValues,
  TaskStatus,
  WorkLog,
  WorkLogFormValues,
} from '../types';

const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      (data && typeof data.message === 'string' && data.message) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  async getHealth(): Promise<{ status: string; storage: string; timestamp: string }> {
    return request('/health');
  },

  async fetchTasks(): Promise<Task[]> {
    const data = await request<{ tasks: Task[] }>('/tasks');
    return data.tasks;
  },

  async createTask(payload: TaskFormValues & { actor?: string }): Promise<Task> {
    const data = await request<{ task: Task }>('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.task;
  },

  async updateTask(id: string, payload: Partial<TaskFormValues> & { actor?: string }): Promise<Task> {
    const data = await request<{ task: Task }>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return data.task;
  },

  async updateTaskStatus(
    id: string,
    payload: { status: TaskStatus; progress?: number; actor?: string }
  ): Promise<Task> {
    const data = await request<{ task: Task }>(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return data.task;
  },

  async deleteTask(id: string, actor?: string): Promise<string> {
    const query = actor ? `?actor=${encodeURIComponent(actor)}` : '';
    const data = await request<{ deletedId: string }>(`/tasks/${id}${query}`, {
      method: 'DELETE',
    });
    return data.deletedId;
  },

  async fetchActivities(limit = 30): Promise<Activity[]> {
    const data = await request<{ activities: Activity[] }>(`/activities?limit=${limit}`);
    return data.activities;
  },

  async fetchWorkLogs(): Promise<WorkLog[]> {
    const data = await request<{ workLogs: WorkLog[] }>('/work-logs');
    return data.workLogs;
  },

  async createWorkLog(
    payload: WorkLogFormValues
  ): Promise<{ workLog: WorkLog; updatedTask: Task }> {
    return request<{ workLog: WorkLog; updatedTask: Task }>('/work-logs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async fetchSettings(): Promise<Settings> {
    const data = await request<{ settings: Settings }>('/settings');
    return data.settings;
  },

  async updateSettings(payload: Partial<Omit<Settings, 'id'>>): Promise<Settings> {
    const data = await request<{ settings: Settings }>('/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return data.settings;
  },

  async resetSampleData(): Promise<{
    tasks: Task[];
    activities: Activity[];
    workLogs: WorkLog[];
    settings: Settings;
  }> {
    return request('/seed/reset', { method: 'POST' });
  },
};
