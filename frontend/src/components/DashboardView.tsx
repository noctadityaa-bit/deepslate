import type { FC } from 'react';
import {
  Activity,
  ArrowUpRight,
  Bot,
  FolderGit2,
  GitCommitHorizontal,
  ListChecks,
  ListPlus,
  LogIn,
  Plus,
  RefreshCw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import type { HealthData, UserResponse } from '../types/contracts';
import type {
  ActivityEvent,
  NavSection,
  Project,
  WorkspaceTask,
} from '../types/dashboard';
import { ActivityFeed } from './ActivityFeed';
import { AsyncState } from './AsyncState';
import { ProjectCard } from './ProjectCard';
import { SectionHeader } from './SectionHeader';
import { StatCard } from './StatCard';
import { TaskProgressCard } from './TaskProgressCard';

interface DashboardViewProps {
  user: UserResponse | null;
  isAuthenticated: boolean;
  health: HealthData | null;
  healthLoading: boolean;
  healthError: string | null;
  projects: Project[];
  projectsTotal: number;
  projectsLoading: boolean;
  projectsError: string | null;
  tasks: WorkspaceTask[];
  selectedTaskId: string | null;
  tasksLoading: boolean;
  tasksMutating: boolean;
  isPolling: boolean;
  tasksError: string | null;
  activities: ActivityEvent[];
  onOpenAuth: () => void;
  onOpenNewProject: () => void;
  onOpenNewTask: () => void;
  onRetryHealth: () => void;
  onRetryProjects: () => void;
  onRetryTasks: () => void;
  onSelectTask: (taskId: string) => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
  onCancelTask: (taskId: string) => void;
  onRetryTask: (taskId: string) => void;
  onNavigate: (section: NavSection) => void;
}

export const DashboardView: FC<DashboardViewProps> = ({
  user,
  isAuthenticated,
  health,
  healthLoading,
  healthError,
  projects,
  projectsTotal,
  projectsLoading,
  projectsError,
  tasks,
  selectedTaskId,
  tasksLoading,
  tasksMutating,
  isPolling,
  tasksError,
  activities,
  onOpenAuth,
  onOpenNewProject,
  onOpenNewTask,
  onRetryHealth,
  onRetryProjects,
  onRetryTasks,
  onSelectTask,
  onEditProject,
  onDeleteProject,
  onCancelTask,
  onRetryTask,
  onNavigate,
}) => {
  const completedTasks = tasks.filter(
    (task) => task.status === 'completed',
  ).length;
  const activeTasks = tasks.filter(
    (task) =>
      task.status === 'in_progress' ||
      task.status === 'verifying' ||
      task.status === 'queued',
  ).length;

  const actualUserName = user ? user.email.split('@')[0] : null;
  const healthLabel = healthLoading
    ? 'Checking...'
    : healthError
      ? 'Offline'
      : health?.status === 'ok'
        ? 'Healthy'
        : health?.status ?? 'Unknown';
  const healthDelta = healthLoading
    ? 'Polling /api/v1/health'
    : healthError
      ? 'Backend unreachable'
      : health
        ? `DB: ${health.database} · Docker: ${health.docker}`
        : '—';

  return (
    <div className="ds-dashboard">
      <header className="ds-welcome-banner">
        <div className="ds-welcome-copy">
          <div className="ds-eyebrow">
            <Terminal size={13} />
            <span>DEEPSLATE CONTROL PLANE</span>
            <span
              className={`ds-eyebrow-pill ${healthError ? 'is-offline' : ''}`}
            >
              {healthError
                ? 'Backend Offline'
                : health
                  ? `Live API v${health.version}`
                  : 'Connecting...'}
            </span>
          </div>
          <h1 className="ds-welcome-title">
            {isAuthenticated && actualUserName ? (
              <>
                Welcome back, <span>{actualUserName}</span>
              </>
            ) : (
              <>
                Welcome to <span>DEEPSLATE</span>
              </>
            )}
          </h1>
          <p className="ds-welcome-subtitle">
            Monitor real backend projects, queue autonomous tasks, and inspect
            persisted task execution events across your DEEPSLATE runtime.
          </p>
        </div>

        <div className="ds-welcome-actions">
          {!isAuthenticated ? (
            <button
              type="button"
              className="ds-btn ds-btn-primary"
              onClick={onOpenAuth}
            >
              <LogIn size={16} />
              <span>Sign In</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                className="ds-btn ds-btn-ghost"
                onClick={onOpenNewTask}
                disabled={projects.length === 0}
                title={
                  projects.length === 0
                    ? 'Create a project first'
                    : 'Queue a new task'
                }
              >
                <ListPlus size={16} />
                <span>New Task</span>
              </button>
              <button
                type="button"
                className="ds-btn ds-btn-primary"
                onClick={onOpenNewProject}
              >
                <Plus size={16} />
                <span>New Project</span>
              </button>
            </>
          )}
        </div>
      </header>

      <section className="ds-stats-grid" aria-label="Workspace overview">
        <StatCard
          label="Active Projects"
          value={isAuthenticated ? projectsTotal : '—'}
          delta={
            isAuthenticated
              ? `${projects.length} loaded from API`
              : 'Sign in to load projects'
          }
          icon={FolderGit2}
          accent="violet"
        />
        <StatCard
          label="Active Agents"
          value="Unavailable"
          delta="Agent API not implemented"
          icon={Bot}
          accent="blue"
        />
        <StatCard
          label="Tasks Completed"
          value={isAuthenticated ? `${completedTasks}/${tasks.length}` : '—'}
          delta={
            isAuthenticated
              ? `${activeTasks} active or queued`
              : 'Sign in to load tasks'
          }
          icon={GitCommitHorizontal}
          accent="violet"
        />
        <StatCard
          label="Sandbox Health"
          value={healthLabel}
          delta={healthDelta}
          icon={ShieldCheck}
          accent="blue"
        />
      </section>

      {healthError && (
        <AsyncState
          variant="error"
          title="Backend Health Check Failed"
          description={healthError}
          onRetry={onRetryHealth}
        />
      )}

      <section className="ds-section" aria-label="Recent Projects">
        <SectionHeader
          title="Recent Projects"
          subtitle="Workspaces synced with /api/v1/projects"
          icon={FolderGit2}
          count={isAuthenticated ? projectsTotal : undefined}
          action={
            isAuthenticated ? (
              <button
                type="button"
                className="ds-link-btn"
                onClick={() => onNavigate('projects')}
              >
                <span>View all</span>
                <ArrowUpRight size={14} />
              </button>
            ) : undefined
          }
        />

        {!isAuthenticated ? (
          <AsyncState
            variant="unauthenticated"
            title="Authentication Required"
            description="Sign in or register to view and create projects on the backend."
            actionLabel="Sign In / Register"
            onAction={onOpenAuth}
          />
        ) : projectsLoading ? (
          <AsyncState
            variant="loading"
            title="Loading projects..."
            description="Fetching your workspaces from /api/v1/projects"
          />
        ) : projectsError ? (
          <AsyncState
            variant="error"
            title="Could not load projects"
            description={projectsError}
            onRetry={onRetryProjects}
          />
        ) : projects.length === 0 ? (
          <AsyncState
            variant="empty"
            title="No projects yet"
            description="Create your first DEEPSLATE project workspace to get started."
            actionLabel="New Project"
            onAction={onOpenNewProject}
          />
        ) : (
          <div className="ds-projects-grid">
            {projects.slice(0, 4).map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={() => onNavigate('projects')}
                onEdit={onEditProject}
                onDelete={onDeleteProject}
              />
            ))}
          </div>
        )}
      </section>

      <section className="ds-section" aria-label="Task Progress">
        <SectionHeader
          title="Task Progress"
          subtitle={
            isPolling
              ? 'Live task status from /api/v1/tasks (auto-polling every 5s; WebSocket unavailable)'
              : 'Live task status from /api/v1/tasks (click a task to inspect its events)'
          }
          icon={ListChecks}
          count={isAuthenticated ? tasks.length : undefined}
          action={
            isAuthenticated ? (
              <button
                type="button"
                className="ds-link-btn"
                onClick={onRetryTasks}
                disabled={tasksLoading}
              >
                <RefreshCw size={13} />
                <span>Refresh</span>
              </button>
            ) : undefined
          }
        />

        {!isAuthenticated ? (
          <AsyncState
            variant="unauthenticated"
            title="Sign in to view tasks"
            description="Task execution history and controls require an authenticated session."
            actionLabel="Sign In"
            onAction={onOpenAuth}
          />
        ) : tasksLoading ? (
          <AsyncState
            variant="loading"
            title="Loading tasks..."
            description="Fetching queued and active tasks from /api/v1/tasks"
          />
        ) : tasksError ? (
          <AsyncState
            variant="error"
            title="Could not load tasks"
            description={tasksError}
            onRetry={onRetryTasks}
          />
        ) : tasks.length === 0 ? (
          <AsyncState
            variant="empty"
            title="No tasks queued"
            description={
              projects.length > 0
                ? 'Queue a task on any project to track execution progress here.'
                : 'Create a project first, then queue a task.'
            }
            actionLabel={projects.length > 0 ? 'Queue Task' : undefined}
            onAction={projects.length > 0 ? onOpenNewTask : undefined}
          />
        ) : (
          <div className="ds-tasks-grid">
            {tasks.map((task) => (
              <TaskProgressCard
                key={task.id}
                task={task}
                isSelected={task.id === selectedTaskId}
                isMutating={tasksMutating}
                onSelectTask={onSelectTask}
                onCancelTask={onCancelTask}
                onRetryTask={onRetryTask}
              />
            ))}
          </div>
        )}
      </section>

      <section className="ds-section" aria-label="Agent Activity">
        <SectionHeader
          title="Agent Activity & Events"
          subtitle="Task events from /api/v1/tasks/{id}/events · Agent Fleet API not implemented"
          icon={Activity}
          action={
            isAuthenticated ? (
              <button
                type="button"
                className="ds-link-btn"
                onClick={() => onNavigate('agents')}
              >
                <span>Agent Fleet</span>
                <ArrowUpRight size={14} />
              </button>
            ) : undefined
          }
        />

        {!isAuthenticated ? (
          <AsyncState
            variant="unauthenticated"
            title="Sign in to view Agent Activity & Events"
            description="Authentication is required to inspect task events and agent execution status."
            actionLabel="Sign In"
            onAction={onOpenAuth}
          />
        ) : (
          <div className="ds-lower-grid">
            <AsyncState
              variant="empty"
              title="Agent Fleet API unavailable"
              description="Backend endpoint /api/v1/tasks/{task_id}/agents is not implemented yet. Live agent runs will appear here once available."
              actionLabel="Open Agent Fleet"
              onAction={() => onNavigate('agents')}
            />

            {activities.length === 0 ? (
              <AsyncState
                variant="empty"
                title="No task events yet"
                description="Persisted events from /api/v1/tasks/{task_id}/events will appear here once a task runs."
              />
            ) : (
              <ActivityFeed events={activities} />
            )}
          </div>
        )}
      </section>
    </div>
  );
};
