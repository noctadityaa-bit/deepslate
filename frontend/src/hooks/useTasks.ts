import { useCallback, useEffect, useState } from 'react';
import {
  ApiClientError,
  cancelTask as apiCancelTask,
  createProjectTask as apiCreateProjectTask,
  fetchTaskEvents,
  fetchTasks,
  retryTask as apiRetryTask,
} from '../api';
import type {
  CreateTaskRequest,
  TaskEventEnvelope,
  TaskResponse,
} from '../types/contracts';

export interface UseTasksResult {
  tasks: TaskResponse[];
  total: number;
  events: TaskEventEnvelope[];
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createTask: (
    projectId: string,
    payload: CreateTaskRequest,
  ) => Promise<TaskResponse | null>;
  cancelTask: (taskId: string) => Promise<boolean>;
  retryTask: (taskId: string) => Promise<boolean>;
}

export function useTasks(isAuthenticated: boolean): UseTasksResult {
  const [tasks, setTasks] = useState<TaskResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [events, setEvents] = useState<TaskEventEnvelope[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setTasks([]);
      setTotal(0);
      setEvents([]);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchTasks({ limit: 50, offset: 0 });
      setTasks(data.items);
      setTotal(data.total);

      if (data.items.length > 0) {
        const latestTask = data.items[0];
        try {
          const evData = await fetchTaskEvents(latestTask.task_id, 0, 20);
          setEvents(evData.events);
        } catch {
          setEvents([]);
        }
      } else {
        setEvents([]);
      }
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'Failed to load tasks',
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

  const createTask = useCallback(
    async (
      projectId: string,
      payload: CreateTaskRequest,
    ): Promise<TaskResponse | null> => {
      setIsMutating(true);
      setError(null);
      try {
        const created = await apiCreateProjectTask(projectId, payload);
        setTasks((prev) => [created, ...prev]);
        setTotal((prev) => prev + 1);
        return created;
      } catch (err) {
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Failed to create task',
        );
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    [],
  );

  const cancelTask = useCallback(
    async (taskId: string): Promise<boolean> => {
      setIsMutating(true);
      setError(null);
      try {
        const updated = await apiCancelTask(taskId);
        setTasks((prev) =>
          prev.map((t) =>
            t.task_id === taskId
              ? { ...t, status: updated.status, updated_at: updated.updated_at }
              : t,
          ),
        );
        return true;
      } catch (err) {
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Failed to cancel task',
        );
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [],
  );

  const retryTask = useCallback(
    async (taskId: string): Promise<boolean> => {
      setIsMutating(true);
      setError(null);
      try {
        const updated = await apiRetryTask(taskId);
        setTasks((prev) =>
          prev.map((t) =>
            t.task_id === taskId
              ? {
                  ...t,
                  status: updated.status,
                  retry_count: updated.retry_count,
                  debug_cycle_count: updated.debug_cycle_count,
                  updated_at: updated.updated_at,
                  error_message: null,
                }
              : t,
          ),
        );
        return true;
      } catch (err) {
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Failed to retry task',
        );
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [],
  );

  return {
    tasks,
    total,
    events,
    isLoading,
    isMutating,
    error,
    refresh,
    createTask,
    cancelTask,
    retryTask,
  };
}
