// FILE: src/components/WebBookReader.tsx
// Interactive WebBook Reader with live Weighted Scorecard calculation,
// worksheet hydration, clipboard export, and Google Sheets sync via progress.record.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Copy, Loader2, Save } from 'lucide-react';

export interface WebBookReaderProps {
  moduleId: string;
  title: string;
  contentHtml: string;
  initialAnswersJson?: string;
  readOnlyPreview?: boolean;
  saving?: boolean;
  onSaveAnswers?: (answersJson: string) => Promise<void>;
}

type AnswerMap = Record<string, string | boolean>;

function sanitizeWebBookHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  return rawHtml
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, '');
}

function parseAnswersJson(raw?: string): AnswerMap {
  if (!raw || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as AnswerMap;
    }
  } catch {
    // Ignore malformed stored JSON
  }
  return {};
}

function recalcScoreTables(root: HTMLElement): void {
  const tables = root.querySelectorAll<HTMLTableElement>('table.lms-score');
  tables.forEach((table) => {
    const totals: number[] = [];
    const rows = table.querySelectorAll<HTMLTableRowElement>('tbody tr[data-w]');
    rows.forEach((row) => {
      const weight = Number(row.getAttribute('data-w') || 0);
      const inputs = row.querySelectorAll<HTMLInputElement>('input.lms-num');
      inputs.forEach((inp, colIdx) => {
        const val = parseFloat(inp.value.replace(',', '.'));
        const num = Number.isFinite(val) ? val : 0;
        totals[colIdx] = (totals[colIdx] || 0) + (num * weight) / 100;
      });
    });
    totals.forEach((sum, colIdx) => {
      const cell = table.querySelector<HTMLElement>(`[data-lms-tot="${colIdx}"]`);
      if (cell) {
        cell.textContent = sum.toFixed(2).replace('.', ',');
      }
    });
  });
}

function collectAnswersFromDom(root: HTMLElement): {
  answers: AnswerMap;
  totalFields: number;
  filledFields: number;
  formattedLines: string[];
} {
  const answers: AnswerMap = {};
  const formattedLines: string[] = [];
  const seenRadioKeys = new Set<string>();
  let totalFields = 0;
  let filledFields = 0;

  const elements = root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-lms-f]');
  elements.forEach((el) => {
    const key = el.getAttribute('data-lms-f') || '';
    if (!key) return;
    const label = el.getAttribute('data-lms-l') || el.getAttribute('aria-label') || key;

    if (el instanceof HTMLInputElement && el.type === 'radio') {
      if (!seenRadioKeys.has(key)) {
        seenRadioKeys.add(key);
        totalFields++;
      }
      if (el.checked) {
        answers[key] = el.value;
        filledFields++;
        formattedLines.push(`- ${label}: ${el.value}`);
      }
    } else if (el instanceof HTMLInputElement && el.type === 'checkbox') {
      totalFields++;
      answers[key] = el.checked;
      if (el.checked) {
        filledFields++;
        formattedLines.push(`- [x] ${label}`);
      }
    } else {
      totalFields++;
      const val = el.value.trim();
      if (val) {
        answers[key] = val;
        filledFields++;
        formattedLines.push(`- ${label}: ${val}`);
      }
    }
  });

  return { answers, totalFields, filledFields, formattedLines };
}

export const WebBookReader: React.FC<WebBookReaderProps> = ({
  moduleId,
  title,
  contentHtml,
  initialAnswersJson,
  readOnlyPreview = false,
  saving = false,
  onSaveAnswers
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [totalFields, setTotalFields] = useState(0);
  const [filledFields, setFilledFields] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [copied, setCopied] = useState(false);

  const safeHtml = useMemo(() => sanitizeWebBookHtml(contentHtml), [contentHtml]);

  // Hydrate inputs from initialAnswersJson & calculate scorecards whenever module changes
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const saved = parseAnswersJson(initialAnswersJson);
    const elements = root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-lms-f]');
    elements.forEach((el) => {
      const key = el.getAttribute('data-lms-f') || '';
      if (!key) return;
      const storedVal = saved[key];

      if (el instanceof HTMLInputElement && el.type === 'radio') {
        if (storedVal !== undefined) {
          el.checked = String(storedVal) === el.value;
        }
      } else if (el instanceof HTMLInputElement && el.type === 'checkbox') {
        if (storedVal !== undefined) {
          el.checked = Boolean(storedVal);
        }
      } else if (storedVal !== undefined) {
        el.value = String(storedVal);
      }
    });

    recalcScoreTables(root);
    const stats = collectAnswersFromDom(root);
    setTotalFields(stats.totalFields);
    setFilledFields(stats.filledFields);
    setDirty(false);
  }, [moduleId, safeHtml, initialAnswersJson]);

  // Event delegation for live input tracking & scorecard auto-calculation
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const handleChange = () => {
      recalcScoreTables(root);
      const stats = collectAnswersFromDom(root);
      setTotalFields(stats.totalFields);
      setFilledFields(stats.filledFields);
      setDirty(true);
    };

    root.addEventListener('input', handleChange);
    root.addEventListener('change', handleChange);
    return () => {
      root.removeEventListener('input', handleChange);
      root.removeEventListener('change', handleChange);
    };
  }, [moduleId, safeHtml]);

  const handleSave = async () => {
    if (!containerRef.current || !onSaveAnswers || readOnlyPreview) return;
    const { answers } = collectAnswersFromDom(containerRef.current);
    await onSaveAnswers(JSON.stringify(answers));
    setDirty(false);
  };

  const handleCopyAnswers = async () => {
    if (!containerRef.current) return;
    const { formattedLines } = collectAnswersFromDom(containerRef.current);
    const header = `Jawaban Lembar Kerja — ${title}\n`;
    const body =
      formattedLines.length > 0
        ? formattedLines.join('\n')
        : '(Belum ada isian lembar kerja pada bab ini.)';
    try {
      await navigator.clipboard.writeText(header + body);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <div className="lf-shadow overflow-hidden rounded-2xl border-2 border-[var(--outline)] bg-[var(--bg-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-interactive)] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--outline)] bg-[var(--accent-solid)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-text-on-solid)]">
            <BookOpen size={13} aria-hidden="true" />
            WebBook Interaktif
          </span>
          {totalFields > 0 && (
            <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
              {filledFields}/{totalFields} isian terisi
            </span>
          )}
          {dirty && !readOnlyPreview && (
            <span className="rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--script-accent)]">
              Belum disimpan
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {totalFields > 0 && (
            <button
              type="button"
              onClick={() => void handleCopyAnswers()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-base)]"
            >
              {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              {copied ? 'Tersalin' : 'Salin Jawaban'}
            </button>
          )}
          {!readOnlyPreview && onSaveAnswers && totalFields > 0 && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="lf-shadow-sm lf-press inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-text-on-solid)] disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
              ) : (
                <Save size={14} aria-hidden="true" />
              )}
              Simpan ke Sheets
            </button>
          )}
        </div>
      </div>

      {readOnlyPreview && (
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 py-2.5 text-xs text-[var(--text-secondary)] sm:px-6">
          <strong>Mode Pratinjau Gratis:</strong> Anda bisa mencoba mengisi latihan interaktif di bawah ini. Daftar &amp; aktifkan kursus agar jawaban Anda tersimpan permanen di Google Sheets lintas perangkat.
        </div>
      )}

      <div
        ref={containerRef}
        className="webbook-reader px-5 py-6 sm:px-8 sm:py-7"
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />

      {!readOnlyPreview && onSaveAnswers && totalFields > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 py-3 sm:px-6">
          <p className="text-xs text-[var(--text-helper)]">
            Jawaban lembar kerja &amp; checkpoint bab ini disimpan langsung ke Google Sheets untuk akun Anda.
          </p>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="lf-shadow-sm lf-press inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-4 py-2 text-xs font-bold text-[var(--accent-text-on-solid)] disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            ) : (
              <Save size={14} aria-hidden="true" />
            )}
            Simpan Jawaban Lembar Kerja
          </button>
        </div>
      )}
    </div>
  );
};
