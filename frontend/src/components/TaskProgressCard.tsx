import type { FC } from 'react';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Clock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { TaskStatus, WorkspaceTask } from '../types/dashboard';
import { ProgressBar } from './ProgressBar';
import type { ProgressTone } from './ProgressBar';

interface TaskProgressCardProps {
  task: WorkspaceTask;
  isSelected?: boolean;
  isMutating?: boolean;
  onSelectTask?: (taskId: string) => void;
  onCancelTask?: (taskId: string) => void;
  onRetryTask?: (taskId: string) => void;
}

const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  in_progress: 'In Progress',
  verifying: 'Verifying',
  queued: 'Queued',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

const TASK_TONES: Record<TaskStatus, ProgressTone> = {
  in_progress: 'violet',
  verifying: 'blue',
  queued: 'warning',
  completed: 'success',
  failed: 'warning',
  cancelled: 'warning',
};

export const TaskProgressCard: FC<TaskProgressCardProps> = ({
  task,
  isSelected = false,
  isMutating = false,
  onSelectTask,
  onCancelTask,
  onRetryTask,
}) => {
  const pct =
    task.totalSteps > 0
      ? Math.round((task.stepsCompleted / task.totalSteps) * 100)
      : 0;
  const isCompleted = task.status === 'completed';
  const isFailed = task.status === 'failed';
  const isCancelled = task.status === 'cancelled';
  const isTerminal = isCompleted || isFailed || isCancelled;

  return (
    <article
      className={`ds-card ds-task-card ${isSelected ? 'is-selected' : ''}`}
      onClick={onSelectTask ? () => onSelectTask(task.id) : undefined}
    >
      <div className="ds-task-top">
        <div className="ds-task-title-wrap">
          <h3 className="ds-task-title">{task.title}</h3>
          <div className="ds-task-meta">
            <span className="ds-chip ds-chip-mono">{task.projectName}</span>
            <span className="ds-meta-item">
              <Bot size={12} />
              {task.agentName}
            </span>
          </div>
        </div>

        <span className={`ds-badge ds-badge-task-${task.status}`}>
          {isCompleted ? (
            <CheckCircle2 size={12} />
          ) : isFailed ? (
            <AlertCircle size={12} />
          ) : (
            <span className="ds-badge-dot" />
          )}
          {task.backendStatus || TASK_STATUS_LABELS[task.status]}
        </span>
      </div>

      <ProgressBar
        value={pct}
        tone={TASK_TONES[task.status]}
        label={`Stage ${task.stepsCompleted} of ${task.totalSteps}`}
        metaText={`${pct}%`}
        ariaLabel={`${task.title} progress`}
      />

      {task.errorMessage && (
        <p className="ds-task-error-msg">{task.errorMessage}</p>
      )}

      <div className="ds-task-footer">
        <span className="ds-meta-item ds-meta-muted">
          <Clock size={12} />
          {task.eta}
        </span>

        {isFailed && onRetryTask && (
          <button
            type="button"
            className="ds-task-action-btn"
            onClick={(e) => {
              e.stopPropagation();
              onRetryTask(task.id);
            }}
            disabled={isMutating}
          >
            <RotateCcw size={12} />
            <span>Retry</span>
          </button>
        )}

        {!isTerminal && onCancelTask && (
          <button
            type="button"
            className="ds-task-action-btn"
            onClick={(e) => {
              e.stopPropagation();
              onCancelTask(task.id);
            }}
            disabled={isMutating}
          >
            <XCircle size={12} />
            <span>Cancel</span>
          </button>
        )}
      </div>
    </article>
  );
};
