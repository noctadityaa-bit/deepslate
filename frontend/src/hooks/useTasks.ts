import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ApiClientError,
  cancelTask as apiCancelTask,
  createProjectTask as apiCreateProjectTask,
  fetchTaskEvents,
  fetchTasks,
  retryTask as apiRetryTask,
} from '../api';
import type {
  BackendTaskStatus,
  CreateTaskRequest,
  TaskEventEnvelope,
  TaskResponse,
} from '../types/contracts';

const TERMINAL_STATUSES = new Set<BackendTaskStatus>([
  'COMPLETED',
  'FAILED',
  'CANCELLED',
]);

export interface UseTasksResult {
  tasks: TaskResponse[];
  total: number;
  selectedTaskId: string | null;
  selectTask: (taskId: string) => void;
  events: TaskEventEnvelope[];
  isLoading: boolean;
  isMutating: boolean;
  isPolling: boolean;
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
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const selectedTaskIdRef = useRef<string | null>(null);
  const [events, setEvents] = useState<TaskEventEnvelope[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    selectedTaskIdRef.current = selectedTaskId;
  }, [selectedTaskId]);

  const hasActiveTasks = useMemo(
    () => tasks.some((t) => !TERMINAL_STATUSES.has(t.status)),
    [tasks],
  );

  const loadEventsForTask = useCallback(async (taskId: string | null) => {
    if (!taskId) {
      setEvents([]);
      return;
    }
    try {
      const evData = await fetchTaskEvents(taskId, 0, 50);
      setEvents(evData.events);
    } catch {
      setEvents([]);
    }
  }, []);

  const refresh = useCallback(
    async (silent = false) => {
      if (!isAuthenticated) {
        setTasks([]);
        setTotal(0);
        setSelectedTaskId(null);
        selectedTaskIdRef.current = null;
        setEvents([]);
        setError(null);
        return;
      }

      if (!silent) {
        setIsLoading(true);
      }
      setError(null);
      try {
        const data = await fetchTasks({ limit: 50, offset: 0 });
        setTasks(data.items);
        setTotal(data.total);

        const currentSelected = selectedTaskIdRef.current;
        const targetId =
          currentSelected &&
          data.items.some((t) => t.task_id === currentSelected)
            ? currentSelected
            : (data.items[0]?.task_id ?? null);

        setSelectedTaskId(targetId);
        selectedTaskIdRef.current = targetId;
        await loadEventsForTask(targetId);
      } catch (err) {
        setError(
          err instanceof ApiClientError ? err.message : 'Failed to load tasks',
        );
      } finally {
        if (!silent) {
          setIsLoading(false);
        }
      }
    },
    [isAuthenticated, loadEventsForTask],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  useEffect(() => {
    if (!isAuthenticated || !hasActiveTasks) return;

    const intervalId = window.setInterval(() => {
      void refresh(true);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [isAuthenticated, hasActiveTasks, refresh]);

  const selectTask = useCallback(
    (taskId: string) => {
      setSelectedTaskId(taskId);
      selectedTaskIdRef.current = taskId;
      void loadEventsForTask(taskId);
    },
    [loadEventsForTask],
  );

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
        setSelectedTaskId(created.task_id);
        await loadEventsForTask(created.task_id);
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
    [loadEventsForTask],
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
        if (selectedTaskId === taskId) {
          await loadEventsForTask(taskId);
        }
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
    [selectedTaskId, loadEventsForTask],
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
        if (selectedTaskId === taskId) {
          await loadEventsForTask(taskId);
        }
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
    [selectedTaskId, loadEventsForTask],
  );

  return {
    tasks,
    total,
    selectedTaskId,
    selectTask,
    events,
    isLoading,
    isMutating,
    isPolling: isAuthenticated && hasActiveTasks,
    error,
    refresh,
    createTask,
    cancelTask,
    retryTask,
  };
}
