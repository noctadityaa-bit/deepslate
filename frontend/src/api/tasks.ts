import { apiRequest } from './client';
import type {
  BackendTaskStatus,
  CancelTaskData,
  CreateTaskRequest,
  PaginatedTasksData,
  RetryTaskData,
  TaskEventsData,
  TaskResponse,
} from '../types/contracts';

export async function fetchTasks(options?: {
  project_id?: string;
  status?: BackendTaskStatus;
  limit?: number;
  offset?: number;
}): Promise<PaginatedTasksData> {
  const params = new URLSearchParams();
  if (options?.project_id) params.set('project_id', options.project_id);
  if (options?.status) params.set('status', options.status);
  params.set('limit', String(options?.limit ?? 50));
  params.set('offset', String(options?.offset ?? 0));

  const res = await apiRequest<PaginatedTasksData>(
    `/tasks?${params.toString()}`,
    { method: 'GET' },
  );
  return res.data;
}

export async function fetchProjectTasks(
  projectId: string,
  options?: {
    status?: BackendTaskStatus;
    limit?: number;
    offset?: number;
  },
): Promise<PaginatedTasksData> {
  const params = new URLSearchParams();
  if (options?.status) params.set('status', options.status);
  params.set('limit', String(options?.limit ?? 50));
  params.set('offset', String(options?.offset ?? 0));

  const res = await apiRequest<PaginatedTasksData>(
    `/projects/${projectId}/tasks?${params.toString()}`,
    { method: 'GET' },
  );
  return res.data;
}

export async function createProjectTask(
  projectId: string,
  payload: CreateTaskRequest,
): Promise<TaskResponse> {
  const res = await apiRequest<TaskResponse>(`/projects/${projectId}/tasks`, {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function fetchTaskById(taskId: string): Promise<TaskResponse> {
  const res = await apiRequest<TaskResponse>(`/tasks/${taskId}`, {
    method: 'GET',
  });
  return res.data;
}

export async function cancelTask(taskId: string): Promise<CancelTaskData> {
  const res = await apiRequest<CancelTaskData>(`/tasks/${taskId}/cancel`, {
    method: 'POST',
  });
  return res.data;
}

export async function retryTask(taskId: string): Promise<RetryTaskData> {
  const res = await apiRequest<RetryTaskData>(`/tasks/${taskId}/retry`, {
    method: 'POST',
  });
  return res.data;
}

export async function fetchTaskEvents(
  taskId: string,
  afterSequence = 0,
  limit = 100,
): Promise<TaskEventsData> {
  const params = new URLSearchParams({
    after_sequence: String(afterSequence),
    limit: String(limit),
  });
  const res = await apiRequest<TaskEventsData>(
    `/tasks/${taskId}/events?${params.toString()}`,
    { method: 'GET' },
  );
  return res.data;
}
