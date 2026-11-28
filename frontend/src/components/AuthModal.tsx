import { useEffect, useState } from 'react';
import type { FC, FormEvent } from 'react';
import { KeyRound, Loader2, X } from 'lucide-react';
import type { LoginRequest, RegisterRequest } from '../types/contracts';

interface AuthModalProps {
  isOpen: boolean;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onClearError: () => void;
  onLogin: (payload: LoginRequest) => Promise<boolean>;
  onRegister: (payload: RegisterRequest) => Promise<boolean>;
}

export const AuthModal: FC<AuthModalProps> = ({
  isOpen,
  isSubmitting,
  error,
  onClose,
  onClearError,
  onLogin,
  onRegister,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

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

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    onClearError();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) return;

    const ok =
      mode === 'login'
        ? await onLogin({ email: cleanEmail, password })
        : await onRegister({ email: cleanEmail, password });

    if (ok) {
      setEmail('');
      setPassword('');
      onClose();
    }
  };

  return (
    <div
      className="ds-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div className="ds-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ds-modal-header">
          <div className="ds-modal-title-wrap">
            <span className="ds-section-icon-wrap">
              <KeyRound size={16} />
            </span>
            <div>
              <h2 id="auth-modal-title" className="ds-modal-title">
                {mode === 'login' ? 'Sign In to DEEPSLATE' : 'Create Account'}
              </h2>
              <p className="ds-modal-subtitle">
                Authenticate with JWT to access live projects and tasks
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

        <div className="ds-auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`ds-filter-pill ${mode === 'login' ? 'is-active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`ds-filter-pill ${mode === 'register' ? 'is-active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Register
          </button>
        </div>

        <form className="ds-modal-form" onSubmit={handleSubmit}>
          {error && (
            <div className="ds-form-error" role="alert">
              {error}
            </div>
          )}

          <label className="ds-field">
            <span>Email</span>
            <input
              type="email"
              placeholder="developer@deepslate.dev"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </label>

          <label className="ds-field">
            <span>Password</span>
            <input
              type="password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={mode === 'register' ? 8 : 1}
              required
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
              <span>{mode === 'login' ? 'Sign In' : 'Register'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
