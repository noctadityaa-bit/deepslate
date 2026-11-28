import type { FC } from 'react';
import {
  Bot,
  FolderKanban,
  LayoutDashboard,
  LogIn,
  LogOut,
  RotateCcw,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import type { HealthData, UserResponse } from '../types/contracts';
import type { NavSection } from '../types/dashboard';
import { Logo } from './Logo';

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: string;
}

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  isOpen: boolean;
  onClose: () => void;
  projectCount: number | null;
  developerName: string;
  roleTitle: string;
  user: UserResponse | null;
  health: HealthData | null;
  healthLoading: boolean;
  healthError: string | null;
  onRetryHealth: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const Sidebar: FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  isOpen,
  onClose,
  projectCount,
  developerName,
  roleTitle,
  user,
  health,
  healthLoading,
  healthError,
  onRetryHealth,
  onOpenAuth,
  onLogout,
}) => {
  const navItems: NavItemConfig[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'projects',
      label: 'Projects',
      icon: FolderKanban,
      badge: projectCount !== null ? String(projectCount) : '—',
    },
    {
      id: 'agents',
      label: 'Agents',
      icon: Bot,
      badge: 'Mock',
    },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onClose();
  };

  const displayName = user ? user.email.split('@')[0] : developerName;
  const displayRole = user ? user.email : roleTitle;

  return (
    <>
      {isOpen && (
        <div
          className="ds-sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`ds-sidebar ${isOpen ? 'is-open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="ds-sidebar-header">
          <Logo />
          <button
            type="button"
            className="ds-icon-btn ds-mobile-close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="ds-sidebar-section-label">Workspace</div>

        <nav className="ds-nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`ds-nav-item ${isActive ? 'is-active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="ds-nav-item-left">
                  <Icon size={18} className="ds-nav-icon" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="ds-nav-badge">{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="ds-sidebar-spacer" />

        <div className="ds-sidebar-status-card">
          <div className="ds-status-card-header">
            <Sparkles size={14} className="ds-violet-icon" />
            <span>Backend Runtime</span>
          </div>
          {healthLoading ? (
            <p className="ds-status-card-desc">Checking /api/v1/health...</p>
          ) : healthError ? (
            <>
              <p className="ds-status-card-desc">{healthError}</p>
              <button
                type="button"
                className="ds-task-action-btn"
                onClick={onRetryHealth}
              >
                <RotateCcw size={12} />
                <span>Retry health check</span>
              </button>
            </>
          ) : health ? (
            <>
              <p className="ds-status-card-desc">
                DB: {health.database} · Docker: {health.docker} · v{health.version}
              </p>
              <div className="ds-status-pill">
                <span className="ds-pulse-dot" />
                <span>
                  {health.status === 'ok'
                    ? 'Backend operational'
                    : 'Backend degraded'}
                </span>
              </div>
            </>
          ) : null}
        </div>

        <div className="ds-sidebar-profile">
          <div className="ds-avatar" aria-hidden="true">
            {displayName.slice(0, 2).toUpperCase()}
          </div>
          <div className="ds-profile-meta">
            <span className="ds-profile-name">{displayName}</span>
            <span className="ds-profile-role">
              {user ? displayRole : 'Not signed in'}
            </span>
          </div>
          {user ? (
            <button
              type="button"
              className="ds-icon-btn"
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={15} />
            </button>
          ) : (
            <button
              type="button"
              className="ds-icon-btn"
              onClick={onOpenAuth}
              title="Sign in"
              aria-label="Sign in"
            >
              <LogIn size={15} />
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
