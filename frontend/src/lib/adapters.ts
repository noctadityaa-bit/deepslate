import type {
  BackendTaskStatus,
  ProjectResponse,
  TaskEventEnvelope,
  TaskResponse,
} from '../types/contracts';
import type {
  ActivityEvent,
  Project,
  ProjectStatus,
  TaskStatus,
  WorkspaceTask,
} from '../types/dashboard';

export function formatRelativeTime(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;

  const diffSeconds = Math.max(
    0,
    Math.floor((Date.now() - parsed.getTime()) / 1000),
  );
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

const ACTIVE_BACKEND_STATUSES = new Set<BackendTaskStatus>([
  'PENDING',
  'QUEUED',
  'PLANNING',
  'ARCHITECTING',
  'DEVELOPING',
  'EXECUTING',
  'TESTING',
  'DEBUGGING',
  'REVIEWING',
  'AWAITING_APPROVAL',
]);

export function mapBackendProjectToUI(
  project: ProjectResponse,
  tasks: TaskResponse[],
  index: number,
): Project {
  const projectTasks = tasks.filter((t) => t.project_id === project.id);
  const completedCount = projectTasks.filter(
    (t) => t.status === 'COMPLETED',
  ).length;
  const hasActiveTask = projectTasks.some((t) =>
    ACTIVE_BACKEND_STATUSES.has(t.status),
  );

  const status: ProjectStatus = hasActiveTask
    ? 'building'
    : projectTasks.length > 0
      ? 'active'
      : 'idle';

  return {
    id: project.id,
    name: project.name,
    description: project.description || 'No description provided.',
    repository: `workspace/${project.workspace_id.slice(0, 8)}`,
    branch: 'local',
    framework: 'DEEPSLATE API',
    status,
    activeAgents: 0,
    lastUpdated: formatRelativeTime(project.created_at),
    accent: index % 2 === 0 ? 'violet' : 'blue',
    commitsToday: 0,
    tasksCompleted: completedCount,
    tasksTotal: projectTasks.length,
    isLive: true,
    workspaceId: project.workspace_id,
    createdAt: project.created_at,
  };
}

const STAGE_PROGRESS: Record<BackendTaskStatus, number> = {
  PENDING: 0,
  QUEUED: 0,
  PLANNING: 1,
  ARCHITECTING: 2,
  DEVELOPING: 3,
  EXECUTING: 3,
  TESTING: 4,
  DEBUGGING: 4,
  REVIEWING: 5,
  AWAITING_APPROVAL: 5,
  COMPLETED: 6,
  FAILED: 0,
  CANCELLED: 0,
};

function mapTaskStatus(status: BackendTaskStatus): TaskStatus {
  switch (status) {
    case 'COMPLETED':
      return 'completed';
    case 'TESTING':
    case 'REVIEWING':
    case 'AWAITING_APPROVAL':
      return 'verifying';
    case 'PENDING':
    case 'QUEUED':
      return 'queued';
    case 'FAILED':
      return 'failed';
    case 'CANCELLED':
      return 'cancelled';
    default:
      return 'in_progress';
  }
}

export function mapBackendTaskToUI(
  task: TaskResponse,
  projectNameById: Map<string, string>,
): WorkspaceTask {
  return {
    id: task.task_id,
    projectId: task.project_id,
    title: task.requirement,
    projectName:
      projectNameById.get(task.project_id) || task.project_id.slice(0, 8),
    agentName: task.model_preference || 'Orchestrator',
    status: mapTaskStatus(task.status),
    backendStatus: task.status,
    stepsCompleted: STAGE_PROGRESS[task.status] ?? 0,
    totalSteps: 6,
    eta: `Updated ${formatRelativeTime(task.updated_at)}`,
    errorMessage: task.error_message,
    retryCount: task.retry_count,
    debugCycleCount: task.debug_cycle_count,
    isLive: true,
  };
}

export function mapTaskEventToActivity(
  event: TaskEventEnvelope,
  projectName: string,
): ActivityEvent {
  const isFailure =
    event.type.endsWith('.failed') || event.type === 'task.cancelled';
  const isSuccess =
    event.type.endsWith('.completed') || event.type === 'task.created';

  const type: ActivityEvent['type'] = event.type.startsWith('agent.')
    ? 'agent'
    : event.type.startsWith('test.') || event.type.startsWith('execution.')
      ? 'build'
      : event.type.startsWith('approval.')
        ? 'security'
        : 'build';

  const detailStr =
    typeof event.data?.message === 'string'
      ? event.data.message
      : typeof event.data?.reason === 'string'
        ? event.data.reason
        : JSON.stringify(event.data || {});

  return {
    id: event.event_id,
    type,
    title: event.type,
    description: detailStr === '{}' ? `Sequence #${event.sequence}` : detailStr,
    actor:
      typeof event.data?.agent_name === 'string'
        ? event.data.agent_name
        : 'Backend',
    projectName,
    timestamp: formatRelativeTime(event.timestamp),
    status: isFailure ? 'warning' : isSuccess ? 'success' : 'info',
  };
}
