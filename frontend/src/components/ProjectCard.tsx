import type { FC } from 'react';
import { Clock, FolderGit2, ListChecks, Pencil, Trash2 } from 'lucide-react';
import type { Project, ProjectStatus } from '../types/dashboard';
import { ProgressBar } from './ProgressBar';

interface ProjectCardProps {
  project: Project;
  onSelect?: (project: Project) => void;
  onEdit?: (project: Project) => void;
  onDelete?: (projectId: string) => void;
}

const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: 'Active',
  building: 'Building',
  idle: 'Idle',
  archived: 'Archived',
};

export const ProjectCard: FC<ProjectCardProps> = ({
  project,
  onSelect,
  onEdit,
  onDelete,
}) => {
  const completionPct =
    project.tasksTotal > 0
      ? Math.round((project.tasksCompleted / project.tasksTotal) * 100)
      : 0;

  return (
    <article
      className={`ds-card ds-project-card ds-accent-${project.accent}`}
      onClick={onSelect ? () => onSelect(project) : undefined}
    >
      <div className="ds-project-card-header">
        <div className="ds-project-title-wrap">
          <span className="ds-project-icon">
            <FolderGit2 size={16} />
          </span>
          <div>
            <h3 className="ds-project-name">{project.name}</h3>
            <span className="ds-project-repo">{project.repository}</span>
          </div>
        </div>
        <span className={`ds-badge ds-badge-${project.status}`}>
          <span className="ds-badge-dot" />
          {STATUS_LABELS[project.status]}
        </span>
      </div>

      <p className="ds-project-desc">{project.description}</p>

      <div className="ds-project-tags">
        <span className="ds-chip">{project.framework}</span>
        {project.workspaceId && (
          <span className="ds-chip ds-chip-mono">
            ws:{project.workspaceId.slice(0, 8)}
          </span>
        )}
      </div>

      <ProgressBar
        compact
        value={completionPct}
        tone={completionPct === 100 && project.tasksTotal > 0 ? 'success' : project.accent}
        label="Task completion"
        metaText={`${project.tasksCompleted}/${project.tasksTotal} tasks`}
        ariaLabel={`${project.name} task completion`}
      />

      <div className="ds-project-footer">
        <div className="ds-project-metrics">
          <span className="ds-meta-item">
            <ListChecks size={13} />
            {project.tasksTotal}{' '}
            {project.tasksTotal === 1 ? 'task' : 'tasks'}
          </span>
          <span className="ds-meta-item ds-meta-muted">
            <Clock size={12} />
            {project.lastUpdated}
          </span>
        </div>

        {(onEdit || onDelete) && (
          <div className="ds-project-card-actions">
            {onEdit && (
              <button
                type="button"
                className="ds-icon-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(project);
                }}
                title="Edit project"
                aria-label={`Edit ${project.name}`}
              >
                <Pencil size={14} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                className="ds-icon-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(project.id);
                }}
                title="Delete project"
                aria-label={`Delete ${project.name}`}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
