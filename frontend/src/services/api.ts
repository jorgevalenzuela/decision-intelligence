import { Decision, CreateDecisionInput, AnalyticsSummary } from '../types/decision';

const BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API ${res.status}: ${body}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  decisions: {
    list: () => request<Decision[]>('/decisions'),
    get: (id: string) => request<Decision>(`/decisions/${id}`),
    byProject: (name: string) => request<Decision[]>(`/decisions/project/${encodeURIComponent(name)}`),
    create: (input: CreateDecisionInput) =>
      request<Decision>('/decisions', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: string, input: Partial<CreateDecisionInput>) =>
      request<Decision>(`/decisions/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
    delete: (id: string) => request<void>(`/decisions/${id}`, { method: 'DELETE' }),
  },
  analytics: {
    summary: () => request<AnalyticsSummary>('/analytics/summary'),
  },
};
