import { apiRequest } from './client';
import type {
  CreateProjectRequest,
  DeletedProjectData,
  PaginatedProjectsData,
  ProjectResponse,
  UpdateProjectRequest,
} from '../types/contracts';

export async function fetchProjects(
  limit = 50,
  offset = 0,
): Promise<PaginatedProjectsData> {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  const res = await apiRequest<PaginatedProjectsData>(
    `/projects?${params.toString()}`,
    { method: 'GET' },
  );
  return res.data;
}

export async function fetchProjectById(
  projectId: string,
): Promise<ProjectResponse> {
  const res = await apiRequest<ProjectResponse>(`/projects/${projectId}`, {
    method: 'GET',
  });
  return res.data;
}

export async function createProject(
  payload: CreateProjectRequest,
): Promise<ProjectResponse> {
  const res = await apiRequest<ProjectResponse>('/projects', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function updateProject(
  projectId: string,
  payload: UpdateProjectRequest,
): Promise<ProjectResponse> {
  const res = await apiRequest<ProjectResponse>(`/projects/${projectId}`, {
    method: 'PATCH',
    body: payload,
  });
  return res.data;
}

export async function deleteProject(
  projectId: string,
): Promise<DeletedProjectData> {
  const res = await apiRequest<DeletedProjectData>(`/projects/${projectId}`, {
    method: 'DELETE',
  });
  return res.data;
}
