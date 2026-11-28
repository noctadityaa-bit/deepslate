import type { FC, ReactNode } from 'react';
import { AlertTriangle, Inbox, Loader2, Lock, RotateCcw } from 'lucide-react';

interface AsyncStateProps {
  variant: 'loading' | 'error' | 'empty' | 'unauthenticated';
  title: string;
  description?: string;
  onRetry?: () => void;
  actionLabel?: string;
  onAction?: () => void;
  children?: ReactNode;
}

export const AsyncState: FC<AsyncStateProps> = ({
  variant,
  title,
  description,
  onRetry,
  actionLabel,
  onAction,
  children,
}) => {
  return (
    <div className={`ds-async-state ds-async-${variant}`} role="status">
      <div className="ds-async-icon">
        {variant === 'loading' && <Loader2 size={20} className="ds-spin" />}
        {variant === 'error' && <AlertTriangle size={20} />}
        {variant === 'empty' && <Inbox size={20} />}
        {variant === 'unauthenticated' && <Lock size={20} />}
      </div>

      <div className="ds-async-copy">
        <strong className="ds-async-title">{title}</strong>
        {description && <p className="ds-async-desc">{description}</p>}
      </div>

      <div className="ds-async-actions">
        {onRetry && (
          <button
            type="button"
            className="ds-btn ds-btn-ghost ds-btn-sm"
            onClick={onRetry}
          >
            <RotateCcw size={14} />
            <span>Retry</span>
          </button>
        )}
        {onAction && actionLabel && (
          <button
            type="button"
            className="ds-btn ds-btn-primary ds-btn-sm"
            onClick={onAction}
          >
            <span>{actionLabel}</span>
          </button>
        )}
        {children}
      </div>
    </div>
  );
};
