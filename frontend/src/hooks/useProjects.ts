import { useCallback, useEffect, useState } from 'react';
import {
  ApiClientError,
  createProject as apiCreateProject,
  deleteProject as apiDeleteProject,
  fetchProjects,
  updateProject as apiUpdateProject,
} from '../api';
import type {
  CreateProjectRequest,
  ProjectResponse,
  UpdateProjectRequest,
} from '../types/contracts';

export interface UseProjectsResult {
  projects: ProjectResponse[];
  total: number;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createProject: (
    payload: CreateProjectRequest,
  ) => Promise<ProjectResponse | null>;
  updateProject: (
    projectId: string,
    payload: UpdateProjectRequest,
  ) => Promise<ProjectResponse | null>;
  deleteProject: (projectId: string) => Promise<boolean>;
}

export function useProjects(isAuthenticated: boolean): UseProjectsResult {
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setProjects([]);
      setTotal(0);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchProjects(50, 0);
      setProjects(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load projects',
      );
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  const createProject = useCallback(
    async (payload: CreateProjectRequest): Promise<ProjectResponse | null> => {
      setIsMutating(true);
      setError(null);
      try {
        const created = await apiCreateProject(payload);
        setProjects((prev) => [created, ...prev]);
        setTotal((prev) => prev + 1);
        return created;
      } catch (err) {
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Failed to create project',
        );
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    [],
  );

  const updateProject = useCallback(
    async (
      projectId: string,
      payload: UpdateProjectRequest,
    ): Promise<ProjectResponse | null> => {
      setIsMutating(true);
      setError(null);
      try {
        const updated = await apiUpdateProject(projectId, payload);
        setProjects((prev) =>
          prev.map((p) => (p.id === projectId ? updated : p)),
        );
        return updated;
      } catch (err) {
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Failed to update project',
        );
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    [],
  );

  const deleteProject = useCallback(
    async (projectId: string): Promise<boolean> => {
      setIsMutating(true);
      setError(null);
      try {
        await apiDeleteProject(projectId);
        setProjects((prev) => prev.filter((p) => p.id !== projectId));
        setTotal((prev) => Math.max(0, prev - 1));
        return true;
      } catch (err) {
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Failed to delete project',
        );
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [],
  );

  return {
    projects,
    total,
    isLoading,
    isMutating,
    error,
    refresh,
    createProject,
    updateProject,
    deleteProject,
  };
}
