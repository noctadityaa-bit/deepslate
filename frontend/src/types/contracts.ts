export type BackendTaskStatus =
  | 'PENDING'
  | 'QUEUED'
  | 'PLANNING'
  | 'ARCHITECTING'
  | 'DEVELOPING'
  | 'EXECUTING'
  | 'TESTING'
  | 'DEBUGGING'
  | 'REVIEWING'
  | 'AWAITING_APPROVAL'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message: string;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorDetail;
}

export interface HealthData {
  status: 'ok' | 'degraded';
  database: 'connected' | 'unavailable';
  docker: 'available' | 'unavailable';
  version: string;
}

export interface UserResponse {
  id: string;
  email: string;
  created_at: string;
}

export interface AuthTokenResponse {
  user: UserResponse;
  access_token: string;
  token_type: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ProjectResponse {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  workspace_id: string;
  created_at: string;
}

export interface PaginatedProjectsData {
  items: ProjectResponse[];
  total: number;
  limit: number;
  offset: number;
}

export interface CreateProjectRequest {
  name: string;
  description?: string | null;
}

export interface UpdateProjectRequest {
  name?: string | null;
  description?: string | null;
}

export interface DeletedProjectData {
  deleted_project_id: string;
}

export interface TaskResponse {
  task_id: string;
  project_id: string;
  status: BackendTaskStatus;
  requirement: string;
  model_preference: string | null;
  retry_count: number;
  debug_cycle_count: number;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedTasksData {
  items: TaskResponse[];
  total: number;
  limit: number;
  offset: number;
}

export interface CreateTaskRequest {
  requirement: string;
  model_preference?: string | null;
}

export interface CancelTaskData {
  task_id: string;
  status: BackendTaskStatus;
  updated_at: string;
}

export interface RetryTaskData {
  task_id: string;
  status: BackendTaskStatus;
  retry_count: number;
  debug_cycle_count: number;
  updated_at: string;
}

export interface TaskEventEnvelope {
  event_id: string;
  task_id: string;
  sequence: number;
  type: string;
  timestamp: string;
  data: Record<string, unknown>;
}

export interface TaskEventsData {
  task_id: string;
  events: TaskEventEnvelope[];
  last_sequence: number;
}
