// FILE: src/components/StepUpPinModal.tsx
// Gate W-01 & U-02: Custom 6-digit Step-Up PIN modal (auth.verifyPin -> stepUpToken)
import React, { useEffect, useState } from 'react';
import { ShieldCheck, X, Loader2, AlertCircle } from 'lucide-react';
import { callGas, isGasOk } from '../lib/gasClient';
import type { ActionName } from '../types/contract';

interface StepUpPinModalProps {
  open: boolean;
  targetAction: ActionName;
  actionLabel: string;
  warningText: string;
  onCancel: () => void;
  onVerified: (stepUpToken: string) => Promise<void> | void;
}

export const StepUpPinModal: React.FC<StepUpPinModalProps> = ({
  open,
  targetAction,
  actionLabel,
  warningText,
  onCancel,
  onVerified
}) => {
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) {
      setPin('');
      setErrorMsg('');
      setSubmitting(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, onCancel]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPin = pin.trim();
    if (!/^\d{6}$/.test(cleanPin)) {
      setErrorMsg('PIN Step-Up harus tepat 6 digit angka.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');

    const res = await callGas<{ stepUpToken: string }>('auth.verifyPin', {
      pin: cleanPin,
      targetAction
    });

    if (!isGasOk(res) || !res.data?.stepUpToken) {
      const retryNote = res.meta?.retryAfterSeconds
        ? ` Coba lagi dalam ${res.meta.retryAfterSeconds} detik.`
        : '';
      setErrorMsg((res.message || 'Verifikasi PIN gagal.') + retryNote);
      setSubmitting(false);
      return;
    }

    try {
      await onVerified(res.data.stepUpToken);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stepup-title"
    >
      <div className="w-full rounded-t-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-md)] sm:max-w-md sm:rounded-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--danger-soft-bg)] text-[var(--danger-soft-text)]">
              <ShieldCheck size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 id="stepup-title" className="font-editorial text-lg font-bold text-[var(--text-primary)]">
                Konfirmasi Step-Up PIN
              </h2>
              <p className="text-xs text-[var(--text-helper)]">{actionLabel}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            aria-label="Tutup modal konfirmasi"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-interactive)]"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-interactive)] p-3 text-sm text-[var(--text-secondary)]">
          {warningText}
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="stepup-pin-input"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              Masukkan PIN Admin (6 Digit)
            </label>
            <input
              id="stepup-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoComplete="one-time-code"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••••"
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 py-2.5 font-mono text-base tracking-[0.35em] text-[var(--text-primary)] sm:text-sm"
              required
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-[var(--danger-soft-bg)] p-3 text-xs font-medium text-[var(--danger-soft-text)]"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={onCancel}
              className="min-h-[42px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-interactive)]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || pin.length !== 6}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[var(--danger-solid)] px-4 py-2 text-sm font-semibold text-[var(--danger-text-on-solid)] disabled:opacity-50"
            >
              {submitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              Verifikasi &amp; Lanjutkan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
