import { useEffect, useState } from 'react';
import type { FC, FormEvent } from 'react';
import { FolderPlus, Loader2, Pencil, X } from 'lucide-react';
import type { Project } from '../types/dashboard';

interface NewProjectModalProps {
  isOpen: boolean;
  isSubmitting: boolean;
  error: string | null;
  initialProject?: Project | null;
  onClose: () => void;
  onCreate: (payload: {
    name: string;
    description?: string | null;
  }) => Promise<boolean>;
}

export const NewProjectModal: FC<NewProjectModalProps> = ({
  isOpen,
  isSubmitting,
  error,
  initialProject = null,
  onClose,
  onCreate,
}) => {
  const isEditing = Boolean(initialProject);
  const [name, setName] = useState(initialProject?.name ?? '');
  const [description, setDescription] = useState(
    initialProject?.description &&
      initialProject.description !== 'No description provided.'
      ? initialProject.description
      : '',
  );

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
    const cleanName = name.trim();
    if (!cleanName) return;

    const ok = await onCreate({
      name: cleanName,
      description: description.trim() || null,
    });

    if (ok) {
      setName('');
      setDescription('');
      onClose();
    }
  };

  return (
    <div
      className="ds-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-project-title"
      onClick={onClose}
    >
      <div className="ds-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ds-modal-header">
          <div className="ds-modal-title-wrap">
            <span className="ds-section-icon-wrap">
              {isEditing ? <Pencil size={16} /> : <FolderPlus size={16} />}
            </span>
            <div>
              <h2 id="new-project-title" className="ds-modal-title">
                {isEditing ? 'Edit Project' : 'Create New Project'}
              </h2>
              <p className="ds-modal-subtitle">
                {isEditing
                  ? 'Update project details via PATCH /api/v1/projects/{id}'
                  : 'Provision a new project workspace on the DEEPSLATE backend'}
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
            <span>Project name</span>
            <input
              type="text"
              placeholder="e.g. deepslate-telemetry"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              required
              autoFocus
            />
          </label>

          <label className="ds-field">
            <span>Description (optional)</span>
            <textarea
              rows={3}
              placeholder="Describe what this workspace builds or orchestrates..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 size={14} className="ds-spin" />}
              <span>{isEditing ? 'Save Changes' : 'Create Project'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
