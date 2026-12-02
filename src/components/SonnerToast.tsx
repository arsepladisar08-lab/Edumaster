// FILE: src/components/SonnerToast.tsx
import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
}

interface SonnerToastProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const VARIANT_STYLES: Record<ToastVariant, { border: string; iconColor: string }> = {
  success: { border: 'border-l-[var(--success-solid)]', iconColor: 'text-[var(--success-solid)]' },
  error: { border: 'border-l-[var(--danger-solid)]', iconColor: 'text-[var(--danger-solid)]' },
  warning: { border: 'border-l-[var(--warning-solid)]', iconColor: 'text-[var(--warning-solid)]' },
  info: { border: 'border-l-[var(--accent-solid)]', iconColor: 'text-[var(--accent-solid)]' }
};

export const SonnerToastStack: React.FC<SonnerToastProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((t) => {
        const style = VARIANT_STYLES[t.variant];
        return (
          <div
            key={t.id}
            role="status"
            className={`flex items-start gap-3 rounded-lg border border-[var(--border-subtle)] border-l-4 ${style.border} bg-[var(--bg-surface)] p-3.5 shadow-[var(--shadow-md)]`}
          >
            <span className={`mt-0.5 shrink-0 ${style.iconColor}`} aria-hidden="true">
              {t.variant === 'success' && <CheckCircle2 size={18} />}
              {t.variant === 'error' && <AlertCircle size={18} />}
              {t.variant === 'warning' && <AlertTriangle size={18} />}
              {t.variant === 'info' && <Info size={18} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{t.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Tutup notifikasi"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--text-helper)] hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)]"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
