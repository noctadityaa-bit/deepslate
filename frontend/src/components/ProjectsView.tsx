import { useState } from 'react';
import type { FC } from 'react';
import { FolderGit2, Plus, RefreshCw, Search } from 'lucide-react';
import type { Project, ProjectStatus } from '../types/dashboard';
import { AsyncState } from './AsyncState';
import { ProjectCard } from './ProjectCard';
import { SectionHeader } from './SectionHeader';

interface ProjectsViewProps {
  isAuthenticated: boolean;
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpenAuth: () => void;
  onOpenNewProject: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
}

const FILTER_OPTIONS: Array<{ label: string; value: 'all' | ProjectStatus }> = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Building', value: 'building' },
  { label: 'Idle', value: 'idle' },
];

export const ProjectsView: FC<ProjectsViewProps> = ({
  isAuthenticated,
  projects,
  isLoading,
  error,
  onRetry,
  onOpenAuth,
  onOpenNewProject,
  onEditProject,
  onDeleteProject,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');

  const filtered = projects.filter((project) => {
    const matchesStatus =
      statusFilter === 'all' || project.status === statusFilter;
    const normalized = query.trim().toLowerCase();
    const matchesQuery =
      !normalized ||
      project.name.toLowerCase().includes(normalized) ||
      project.description.toLowerCase().includes(normalized) ||
      project.repository.toLowerCase().includes(normalized);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="ds-dashboard">
      <header className="ds-page-header">
        <div>
          <h1 className="ds-page-title">Projects</h1>
          <p className="ds-page-subtitle">
            Manage real backend workspaces from /api/v1/projects.
          </p>
        </div>
        <div className="ds-welcome-actions">
          {isAuthenticated && (
            <>
              <button
                type="button"
                className="ds-btn ds-btn-ghost"
                onClick={onRetry}
                disabled={isLoading}
              >
                <RefreshCw size={15} />
                <span>Refresh</span>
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

      {!isAuthenticated ? (
        <AsyncState
          variant="unauthenticated"
          title="Sign in to manage projects"
          description="Authenticate with JWT to list, create, and delete projects."
          actionLabel="Sign In / Register"
          onAction={onOpenAuth}
        />
      ) : isLoading ? (
        <AsyncState
          variant="loading"
          title="Loading projects..."
          description="Fetching projects from /api/v1/projects"
        />
      ) : error ? (
        <AsyncState
          variant="error"
          title="Failed to load projects"
          description={error}
          onRetry={onRetry}
        />
      ) : (
        <>
          <div className="ds-toolbar">
            <div className="ds-search-box">
              <Search size={15} className="ds-search-icon" />
              <input
                type="search"
                placeholder="Filter projects by name, workspace, or description..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Filter projects"
              />
            </div>

            <div className="ds-filter-pills" role="group" aria-label="Status filter">
              {FILTER_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`ds-filter-pill ${statusFilter === option.value ? 'is-active' : ''}`}
                  onClick={() => setStatusFilter(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <section className="ds-section">
            <SectionHeader
              title="Workspaces"
              icon={FolderGit2}
              count={filtered.length}
            />
            {filtered.length === 0 ? (
              <AsyncState
                variant="empty"
                title={
                  projects.length === 0
                    ? 'No projects created yet'
                    : 'No projects match your filter'
                }
                description={
                  projects.length === 0
                    ? 'Create your first project workspace to get started.'
                    : 'Try clearing your search query or status filter.'
                }
                actionLabel={projects.length === 0 ? 'New Project' : undefined}
                onAction={projects.length === 0 ? onOpenNewProject : undefined}
              />
            ) : (
              <div className="ds-projects-grid">
                {filtered.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onEdit={onEditProject}
                    onDelete={onDeleteProject}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
