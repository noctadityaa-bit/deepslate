import { useMemo, useState } from 'react';
import { LogIn, Menu, Plus } from 'lucide-react';
import { AgentsView } from './components/AgentsView';
import { AuthModal } from './components/AuthModal';
import { DashboardView } from './components/DashboardView';
import { Logo } from './components/Logo';
import { NewProjectModal } from './components/NewProjectModal';
import { NewTaskModal } from './components/NewTaskModal';
import { ProjectsView } from './components/ProjectsView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { INITIAL_AGENTS, INITIAL_SETTINGS } from './data/mockData';
import { useAuth } from './hooks/useAuth';
import { useHealth } from './hooks/useHealth';
import { useProjects } from './hooks/useProjects';
import { useTasks } from './hooks/useTasks';
import {
  mapBackendProjectToUI,
  mapBackendTaskToUI,
  mapTaskEventToActivity,
} from './lib/adapters';
import type {
  Agent,
  NavSection,
  Project,
  WorkspaceSettings,
} from './types/dashboard';
import './App.css';

function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [settings, setSettings] = useState<WorkspaceSettings>(INITIAL_SETTINGS);

  const healthState = useHealth();
  const auth = useAuth();
  const projectsState = useProjects(auth.isAuthenticated);
  const tasksState = useTasks(auth.isAuthenticated);

  const projectNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of projectsState.projects) {
      map.set(p.id, p.name);
    }
    return map;
  }, [projectsState.projects]);

  const uiProjects = useMemo(
    () =>
      projectsState.projects.map((p, idx) =>
        mapBackendProjectToUI(p, tasksState.tasks, idx),
      ),
    [projectsState.projects, tasksState.tasks],
  );

  const uiTasks = useMemo(
    () => tasksState.tasks.map((t) => mapBackendTaskToUI(t, projectNameById)),
    [tasksState.tasks, projectNameById],
  );

  const uiActivities = useMemo(
    () =>
      tasksState.events.map((ev) => {
        const task = tasksState.tasks.find((t) => t.task_id === ev.task_id);
        const projName = task
          ? projectNameById.get(task.project_id) || task.project_id.slice(0, 8)
          : ev.task_id.slice(0, 8);
        return mapTaskEventToActivity(ev, projName);
      }),
    [tasksState.events, tasksState.tasks, projectNameById],
  );

  const handleSaveProject = async (payload: {
    name: string;
    description?: string | null;
  }): Promise<boolean> => {
    if (editingProject) {
      const updated = await projectsState.updateProject(
        editingProject.id,
        payload,
      );
      return updated !== null;
    }
    const created = await projectsState.createProject(payload);
    return created !== null;
  };

  const handleDeleteProject = async (projectId: string) => {
    const deleted = await projectsState.deleteProject(projectId);
    if (deleted) {
      await tasksState.refresh();
    }
  };

  const handleCreateTask = async (
    projectId: string,
    payload: { requirement: string; model_preference?: string | null },
  ): Promise<boolean> => {
    const created = await tasksState.createTask(projectId, payload);
    if (created) {
      await tasksState.refresh();
      return true;
    }
    return false;
  };

  const handleToggleAgent = (agentId: string) => {
    setAgents((prev) =>
      prev.map((agent) => {
        if (agent.id !== agentId) return agent;
        if (agent.status === 'running') {
          return { ...agent, status: 'paused' };
        }
        if (agent.status === 'paused') {
          return { ...agent, status: 'running' };
        }
        return agent;
      }),
    );
  };

  return (
    <div className="ds-shell">
      <div className="ds-ambient-glow" aria-hidden="true" />

      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        projectCount={auth.isAuthenticated ? projectsState.total : null}
        user={auth.user}
        health={healthState.health}
        healthLoading={healthState.isLoading}
        healthError={healthState.error}
        onRetryHealth={() => void healthState.refresh()}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={auth.logout}
      />

      <div className="ds-main-column">
        <header className="ds-mobile-topbar">
          <div className="ds-mobile-topbar-left">
            <button
              type="button"
              className="ds-icon-btn"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <Logo compact />
            <span className="ds-mobile-brand">DEEPSLATE</span>
          </div>
          {auth.isAuthenticated ? (
            <button
              type="button"
              className="ds-btn ds-btn-primary ds-btn-sm"
              onClick={() => setIsNewProjectOpen(true)}
            >
              <Plus size={14} />
              <span>New</span>
            </button>
          ) : (
            <button
              type="button"
              className="ds-btn ds-btn-primary ds-btn-sm"
              onClick={() => setIsAuthOpen(true)}
            >
              <LogIn size={14} />
              <span>Sign In</span>
            </button>
          )}
        </header>

        <main className="ds-main-content">
          {activeSection === 'dashboard' && (
            <DashboardView
              user={auth.user}
              isAuthenticated={auth.isAuthenticated}
              health={healthState.health}
              healthLoading={healthState.isLoading}
              healthError={healthState.error}
              projects={uiProjects}
              projectsTotal={projectsState.total}
              projectsLoading={projectsState.isLoading}
              projectsError={projectsState.error}
              tasks={uiTasks}
              selectedTaskId={tasksState.selectedTaskId}
              tasksLoading={tasksState.isLoading}
              tasksMutating={tasksState.isMutating}
              isPolling={tasksState.isPolling}
              tasksError={tasksState.error}
              activities={uiActivities}
              onOpenAuth={() => setIsAuthOpen(true)}
              onOpenNewProject={() => setIsNewProjectOpen(true)}
              onOpenNewTask={() => setIsNewTaskOpen(true)}
              onRetryHealth={() => void healthState.refresh()}
              onRetryProjects={() => void projectsState.refresh()}
              onRetryTasks={() => void tasksState.refresh()}
              onSelectTask={tasksState.selectTask}
              onEditProject={(project) => setEditingProject(project)}
              onDeleteProject={(id) => void handleDeleteProject(id)}
              onCancelTask={(id) => void tasksState.cancelTask(id)}
              onRetryTask={(id) => void tasksState.retryTask(id)}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'projects' && (
            <ProjectsView
              isAuthenticated={auth.isAuthenticated}
              projects={uiProjects}
              isLoading={projectsState.isLoading}
              error={projectsState.error}
              onRetry={() => void projectsState.refresh()}
              onOpenAuth={() => setIsAuthOpen(true)}
              onOpenNewProject={() => setIsNewProjectOpen(true)}
              onEditProject={(project) => setEditingProject(project)}
              onDeleteProject={(id) => void handleDeleteProject(id)}
            />
          )}

          {activeSection === 'agents' && (
            <AgentsView
              isAuthenticated={auth.isAuthenticated}
              agents={agents}
              onOpenAuth={() => setIsAuthOpen(true)}
              onToggleAgent={handleToggleAgent}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={setSettings}
            />
          )}
        </main>
      </div>

      <AuthModal
        isOpen={isAuthOpen}
        isSubmitting={auth.isSubmitting}
        error={auth.error}
        onClose={() => setIsAuthOpen(false)}
        onClearError={auth.clearError}
        onLogin={auth.login}
        onRegister={auth.register}
      />

      <NewProjectModal
        key={editingProject?.id ?? 'new'}
        isOpen={isNewProjectOpen || Boolean(editingProject)}
        isSubmitting={projectsState.isMutating}
        error={projectsState.error}
        initialProject={editingProject}
        onClose={() => {
          setIsNewProjectOpen(false);
          setEditingProject(null);
        }}
        onCreate={handleSaveProject}
      />

      <NewTaskModal
        isOpen={isNewTaskOpen}
        projects={uiProjects}
        isSubmitting={tasksState.isMutating}
        error={tasksState.error}
        onClose={() => setIsNewTaskOpen(false)}
        onCreate={handleCreateTask}
      />
    </div>
  );
}

export default App;
