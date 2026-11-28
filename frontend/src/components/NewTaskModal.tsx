import { useEffect, useState } from 'react';
import type { FC, FormEvent } from 'react';
import { ListPlus, Loader2, X } from 'lucide-react';
import type { Project } from '../types/dashboard';

interface NewTaskModalProps {
  isOpen: boolean;
  projects: Project[];
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onCreate: (
    projectId: string,
    payload: { requirement: string; model_preference?: string | null },
  ) => Promise<boolean>;
}

export const NewTaskModal: FC<NewTaskModalProps> = ({
  isOpen,
  projects,
  isSubmitting,
  error,
  onClose,
  onCreate,
}) => {
  const [projectId, setProjectId] = useState('');
  const [requirement, setRequirement] = useState('');
  const [modelPreference, setModelPreference] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const targetProject = projectId || projects[0]?.id;
    const cleanReq = requirement.trim();
    if (!targetProject || !cleanReq) return;

    const ok = await onCreate(targetProject, {
      requirement: cleanReq,
      model_preference: modelPreference.trim() || null,
    });
    if (ok) {
      setRequirement('');
      setModelPreference('');
      onClose();
    }
  };

  return (
    <div
      className="ds-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-task-title"
      onClick={onClose}
    >
      <div className="ds-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ds-modal-header">
          <div className="ds-modal-title-wrap">
            <span className="ds-section-icon-wrap">
              <ListPlus size={16} />
            </span>
            <div>
              <h2 id="new-task-title" className="ds-modal-title">
                Queue New Task
              </h2>
              <p className="ds-modal-subtitle">
                Create and queue an autonomous task on the backend
              </p>
            </div>
          </div>
          <button
            type="button"
            className="ds-icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form className="ds-modal-form" onSubmit={handleSubmit}>
          {error && (
            <div className="ds-form-error" role="alert">
              {error}
            </div>
          )}

          <label className="ds-field">
            <span>Target project</span>
            <select
              value={projectId || projects[0]?.id || ''}
              onChange={(e) => setProjectId(e.target.value)}
              required
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <label className="ds-field">
            <span>Task requirement (minimum 10 characters)</span>
            <textarea
              rows={3}
              placeholder="Describe the feature or task to build and test (min 10 chars)..."
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              minLength={10}
              required
              autoFocus
            />
          </label>

          <label className="ds-field">
            <span>Model preference (optional)</span>
            <input
              type="text"
              placeholder="e.g. gemini/gemini-2.5-pro (leave blank for default)"
              value={modelPreference}
              onChange={(e) => setModelPreference(e.target.value)}
            />
          </label>

          <div className="ds-modal-actions">
            <button
              type="button"
              className="ds-btn ds-btn-ghost"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ds-btn ds-btn-primary"
              disabled={isSubmitting || projects.length === 0}
            >
              {isSubmitting && <Loader2 size={14} className="ds-spin" />}
              <span>Queue Task</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
