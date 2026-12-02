// FILE: src/components/StatusBadge.tsx
import React from 'react';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const s = String(status || '').toUpperCase();

  let classes =
    'bg-[var(--bg-interactive)] text-[var(--text-secondary)] border-[var(--border-subtle)]';
  let dotColor = 'bg-[var(--text-helper)]';

  if (s === 'PUBLISHED' || s === 'APPROVED' || s === 'COMPLETED') {
    classes =
      'bg-[var(--success-soft-bg)] text-[var(--success-soft-text)] border-[var(--success-solid)]/25';
    dotColor = 'bg-[var(--success-solid)]';
  } else if (s === 'WAITING_VERIFICATION' || s === 'PENDING_PAYMENT' || s === 'IN_PROGRESS') {
    classes =
      'bg-[var(--warning-soft-bg)] text-[var(--warning-soft-text)] border-[var(--warning-solid)]/30';
    dotColor = 'bg-[var(--warning-solid)]';
  } else if (s === 'REJECTED' || s === 'ARCHIVED') {
    classes =
      'bg-[var(--danger-soft-bg)] text-[var(--danger-soft-text)] border-[var(--danger-solid)]/25';
    dotColor = 'bg-[var(--danger-solid)]';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} aria-hidden="true" />
      {s}
    </span>
  );
};
