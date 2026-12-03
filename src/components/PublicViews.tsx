// FILE: src/components/PublicViews.tsx
// Lime Forest Stitch UI — Screens S01 (Catalog), S02 (Course Detail),
// S03 (Enrollment & Payment Proof), S04 (Student Portal), and S05 (Learning Workspace)
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  BookOpen,
  Clock,
  Lock,
  PlayCircle,
  CheckCircle2,
  Copy,
  KeyRound,
  ArrowLeft,
  ExternalLink,
  Loader2,
  AlertCircle,
  RefreshCw,
  FileText,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Layers,
  ShieldCheck,
  BarChart3,
  GraduationCap,
  Check,
  Award,
  Tag,
  Save,
  Printer,
  X
} from 'lucide-react';
import { callGas, getSavedAttribution, getStudentSession, isGasOk } from '../lib/gasClient';
import {
  driveImageFallbackUrl,
  driveImageUrl,
  formatCurrencyIdr,
  formatDurationMinutes
} from '../lib/driveImage';
import { createSvgFallbackDataUri, MEDIA_PLACEHOLDERS } from '../lib/mediaPlaceholders';
import { ImageUploader } from './ImageUploader';
import { StatusBadge } from './StatusBadge';
import type {
  CourseRecord,
  EnrollmentRecord,
  ModuleRecord,
  ProgressSummary
} from '../types/contract';
import type { ToastVariant } from './SonnerToast';


/* ---------- Inlined Helpers (AI Studio Zero-Missing-Import Safe) ---------- */
interface RevealProps {
  children: React.ReactNode;
  delay?: 0 | 1 | 2 | 3 | 4;
  className?: string;
}

const Reveal: React.FC<RevealProps> = ({ children, delay = 0, className = '' }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const delayClass = delay > 0 ? `reveal-delay-${delay}` : '';
  return (
    <div
      ref={ref}
      className={`reveal-base ${visible ? 'reveal-visible' : ''} ${delayClass} ${className}`}
    >
      {children}
    </div>
  );
};

// Anti-Piracy Dynamic Watermark Overlay for Video & WebBook Readers

interface DynamicWatermarkProps {
  studentName?: string;
  studentEmail?: string;
  enrollmentId?: string;
}

const POSITIONS = [
  'top-4 left-4',
  'top-4 right-4',
  'bottom-4 left-4',
  'bottom-4 right-4',
  'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
];

const DynamicWatermark: React.FC<DynamicWatermarkProps> = ({
  studentName,
  studentEmail,
  enrollmentId
}) => {
  const [posIdx, setPosIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPosIdx((prev) => (prev + 1) % POSITIONS.length);
    }, 12000);
    return () => window.clearInterval(timer);
  }, []);

  const label = [studentName, studentEmail, enrollmentId].filter(Boolean).join(' • ');
  if (!label) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 select-none rounded-lg bg-black/25 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wide text-white/70 backdrop-blur-[1px] transition-all duration-700 ${POSITIONS[posIdx]}`}
    >
      Lisensi: {label}
    </div>
  );
};

// Printable E-Certificate Modal with unique serial number & verification copy


interface CertificateModalProps {
  open: boolean;
  onClose: () => void;
  certificateNumber: string;
  issuedAt?: string;
  studentName: string;
  courseTitle: string;
  instructorName: string;
}

const CertificateModal: React.FC<CertificateModalProps> = ({
  open,
  onClose,
  certificateNumber,
  issuedAt,
  studentName,
  courseTitle,
  instructorName
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const formattedDate = issuedAt
    ? new Date(issuedAt).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    : new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });

  const handleCopySerial = async () => {
    try {
      await navigator.clipboard.writeText(certificateNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sertifikat Kelulusan"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border-2 border-[var(--outline)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5 print:hidden">
          <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[var(--text-primary)]">
            <Award size={18} className="text-[var(--script-accent)]" aria-hidden="true" />
            E-Certificate Kelulusan
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[var(--bg-interactive)]"
          >
            <X size={16} />
          </button>
        </div>

        {/* Certificate Canvas */}
        <div className="p-6 sm:p-8">
          <div className="rounded-2xl border-4 border-double border-[var(--outline)] bg-[var(--bg-base)] p-6 text-center sm:p-10">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[var(--script-accent)]">
              EduMaster Digital • Certificate of Completion
            </p>
            <h2 className="mt-3 font-editorial text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              Sertifikat Kelulusan
            </h2>
            <p className="mt-4 text-xs text-[var(--text-helper)]">Diberikan dengan bangga kepada</p>
            <p className="mt-1 font-script text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">
              {studentName}
            </p>
            <p className="mt-4 text-xs text-[var(--text-secondary)]">
              Telah menyelesaikan 100% kurikulum &amp; lembar kerja praktik pada program:
            </p>
            <p className="mt-1.5 font-editorial text-lg font-extrabold text-[var(--text-primary)] sm:text-xl">
              {courseTitle}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[var(--border-subtle)] pt-5 text-left text-xs">
              <div>
                <p className="text-[var(--text-helper)]">Pengajar / Penerbit</p>
                <p className="mt-0.5 font-bold text-[var(--text-primary)]">{instructorName}</p>
                <p className="text-[11px] text-[var(--text-helper)]">{formattedDate}</p>
              </div>
              <div className="text-right">
                <p className="text-[var(--text-helper)]">Nomor Seri Verifikasi</p>
                <p className="mt-0.5 font-mono font-bold text-[var(--script-accent)]">
                  {certificateNumber}
                </p>
                <p className="text-[11px] text-[var(--text-helper)]">Terverifikasi di Google Sheets</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-base)] px-5 py-3.5 print:hidden">
          <button
            type="button"
            onClick={() => void handleCopySerial()}
            className="btn-micro inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)]"
          >
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied ? 'Nomor Seri Tersalin' : 'Salin Nomor Seri'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-micro lf-shadow-sm inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-4 py-2 text-xs font-bold text-[var(--accent-text-on-solid)]"
          >
            <Printer size={14} aria-hidden="true" />
            Cetak / Simpan PDF
          </button>
        </div>
      </div>
    </div>
  );
};

// Interactive WebBook Reader with live Weighted Scorecard calculation,
// worksheet hydration, clipboard export, and Google Sheets sync via progress.record.



interface WebBookReaderProps {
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

const WebBookReader: React.FC<WebBookReaderProps> = ({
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

export type PublicRoute =
  | { view: 'catalog' }
  | { view: 'course_detail'; slug: string }
  | { view: 'enroll'; courseId: string }
  | { view: 'learn_portal' }
  | { view: 'learn_workspace'; token?: string; enrollmentId?: string };

interface PublicViewsProps {
  route: PublicRoute;
  onNavigate: (next: PublicRoute) => void;
  onOpenStudentPortal: () => void;
  onToast: (variant: ToastVariant, title: string, description?: string) => void;
}

function getSafeCourseThumb(course: CourseRecord): string {
  if (course.thumbnail_file_id) {
    return driveImageUrl(course.thumbnail_file_id, 640);
  }
  if (course.thumbnail_file_url && course.thumbnail_file_url.startsWith('https://')) {
    return course.thumbnail_file_url;
  }
  return MEDIA_PLACEHOLDERS.courseCover.url;
}

export const PublicViews: React.FC<PublicViewsProps> = ({
  route,
  onNavigate,
  onOpenStudentPortal,
  onToast
}) => {
  if (route.view === 'catalog') {
    return <CatalogScreen onNavigate={onNavigate} onOpenStudentPortal={onOpenStudentPortal} />;
  }
  if (route.view === 'course_detail') {
    return <CourseDetailScreen slug={route.slug} onNavigate={onNavigate} />;
  }
  if (route.view === 'enroll') {
    return <EnrollScreen courseId={route.courseId} onNavigate={onNavigate} onToast={onToast} />;
  }
  if (route.view === 'learn_portal') {
    return <LearnPortalScreen onNavigate={onNavigate} onOpenStudentPortal={onOpenStudentPortal} />;
  }
  return (
    <LearningWorkspaceScreen
      token={route.token}
      enrollmentId={route.enrollmentId}
      onNavigate={onNavigate}
      onOpenStudentPortal={onOpenStudentPortal}
      onToast={onToast}
    />
  );
};

/* ---------- S01: High-Conversion Soft-Selling Landing Page + Live Data Catalog ---------- */
const LANDING_FAQS = [
  {
    q: 'Apa bedanya program WebBook Interaktif & Video di EduMaster Digital dengan e-book biasa?',
    a: 'Materi tidak sekadar dibaca lalu dilupakan. Setiap bab dilengkapi lembar kerja praktis, checklist audit, dan kalkulator penilaian (Weighted Scorecard) yang langsung tersimpan ke akun Anda lintas perangkat.'
  },
  {
    q: 'Apakah saya bisa mencoba materi sebelum mendaftar penuh?',
    a: 'Bisa. Program unggulan kami menyediakan pratinjau gratis (seperti Bab 1 WebBook atau video pengantar) langsung di halaman detail kursus agar Anda dapat menilai kualitas metodologinya terlebih dahulu.'
  },
  {
    q: 'Bagaimana cara mengakses ulang materi dan jawaban lembar kerja saya?',
    a: 'Cukup masuk sekali ke Dashboard Peserta menggunakan Akun Google atau Username & Password Anda. Seluruh progres modul dan isian lembar kerja otomatis tersinkronisasi aman di Google Sheets.'
  },
  {
    q: 'Berapa lama akses materi setelah pembayaran diverifikasi?',
    a: 'Setelah pembayaran disetujui admin, akses ruang belajar dan seluruh pembaruan materi pada program tersebut langsung aktif di Dashboard Peserta Anda.'
  }
];

const CatalogScreen: React.FC<{
  onNavigate: (r: PublicRoute) => void;
  onOpenStudentPortal: () => void;
}> = ({ onNavigate, onOpenStudentPortal }) => {
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');
  const [level, setLevel] = useState('Semua');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const loadCourses = async () => {
    setLoading(true);
    setError('');
    const res = await callGas<{ items: CourseRecord[] }>(
      'courses.list',
      {},
      { includeAuth: false }
    );
    if (isGasOk(res) && res.data) {
      setCourses(res.data.items || []);
    } else {
      setError(res.message || 'Gagal memuat katalog kursus.');
    }
    setLoading(false);
  };

  useEffect(() => {
    void loadCourses();
  }, []);

  const categories = ['Semua', ...Array.from(new Set(courses.map((c) => c.category).filter(Boolean)))];
  const levels = ['Semua', ...Array.from(new Set(courses.map((c) => c.level).filter(Boolean)))];

  const totalMinutes = courses.reduce((acc, c) => acc + Number(c.duration_minutes || 0), 0);
  const totalModules = courses.reduce((acc, c) => acc + Number(c.module_count || 0), 0);
  const featuredCourse =
    courses.find((c) => c.slug === 'sistem-radar-hr') || courses[0] || null;

  const filtered = courses.filter((c) => {
    if (category !== 'Semua' && c.category !== category) return false;
    if (level !== 'Semua' && c.level !== level) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${c.title} ${c.summary} ${c.category} ${c.instructor_name}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const scrollToCatalog = () => {
    const el = document.getElementById('katalog-program');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-16 pb-20">
      {/* SECTION 1: Soft-Selling Expert Hero + Live Data Snapshot */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--outline)] bg-[var(--bg-interactive)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--text-primary)]">
              <span className="pulse-dot h-2 w-2 rounded-full bg-[var(--secondary-solid)]" aria-hidden="true" />
              <span>Kurikulum Praktis Berbasis Sistem &amp; Lembar Kerja Live</span>
            </div>

            <h1 className="font-editorial text-4xl font-extrabold leading-[1.12] tracking-tight text-[var(--text-primary)] sm:text-5xl">
              Bangun sistem kerja yang rapi —{' '}
              <span className="font-script text-5xl font-bold text-[var(--script-accent)] sm:text-6xl">
                tanpa harus menebak sendirian.
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
              Kebanyakan materi bisnis hanya berhenti di teori. Di <strong>EduMaster Digital</strong>, setiap program memadukan panduan terstruktur, <strong>WebBook Interaktif</strong>, dan lembar kerja praktik yang langsung tersimpan ke akun Anda — sehingga setiap menit belajar langsung menjadi keputusan nyata.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="btn-micro lf-shadow-sm lf-press inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-6 py-3 text-sm font-extrabold text-[var(--accent-text-on-solid)]"
              >
                <Sparkles size={16} aria-hidden="true" />
                Jelajahi Program Unggulan
              </button>
              {featuredCourse && (
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'course_detail', slug: featuredCourse.slug })}
                  className="btn-micro inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-[var(--outline)] bg-[var(--bg-base)] px-5 py-3 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
                >
                  <BookOpen size={16} aria-hidden="true" />
                  Coba Pratinjau Gratis
                </button>
              )}
              <button
                type="button"
                onClick={onOpenStudentPortal}
                className="btn-micro inline-flex min-h-[48px] items-center gap-1.5 rounded-xl px-4 py-3 text-sm font-bold text-[var(--script-accent)] hover:bg-[var(--bg-interactive)]"
              >
                <GraduationCap size={16} aria-hidden="true" />
                Dashboard Peserta
              </button>
            </div>

            {/* Live Informative Data Strip */}
            <div className="grid grid-cols-3 gap-3 pt-3 sm:max-w-lg">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3">
                <p className="font-editorial text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                  {loading ? '—' : courses.length}
                </p>
                <p className="text-[11px] font-semibold text-[var(--text-helper)]">Program Aktif</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3">
                <p className="font-editorial text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                  {loading ? '—' : totalModules || '8+'}
                </p>
                <p className="text-[11px] font-semibold text-[var(--text-helper)]">Modul &amp; Bab Praktik</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3">
                <p className="font-editorial text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                  {loading ? '—' : `${totalMinutes}m`}
                </p>
                <p className="text-[11px] font-semibold text-[var(--text-helper)]">Durasi Terkurasi</p>
              </div>
            </div>
          </div>

          {/* Right Highlight Card: Informative Visual Proof */}
          <div className="lg:col-span-5">
            <div className="float-gentle lf-shadow rounded-2xl border-2 border-[var(--outline)] bg-[var(--bg-base)] p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--script-accent)]">
                  <BarChart3 size={15} aria-hidden="true" />
                  Rekomendasi Utama
                </span>
                <span className="rounded-full border border-[var(--outline)] bg-[var(--accent-solid)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--accent-text-on-solid)]">
                  Bab 1 Gratis
                </span>
              </div>

              {featuredCourse ? (
                <div className="mt-4 space-y-4">
                  <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-interactive)]">
                    <img
                      src={getSafeCourseThumb(featuredCourse)}
                      alt={featuredCourse.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-mono text-[11px] font-bold uppercase text-[var(--script-accent)]">
                      {featuredCourse.category} • {formatDurationMinutes(featuredCourse.duration_minutes)}
                    </p>
                    <h2 className="mt-1 font-editorial text-xl font-extrabold text-[var(--text-primary)]">
                      {featuredCourse.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {featuredCourse.summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                    <div>
                      <p className="text-[11px] text-[var(--text-helper)]">Investasi Program</p>
                      <p className="font-editorial text-lg font-extrabold tabular-nums text-[var(--text-primary)]">
                        {formatCurrencyIdr(featuredCourse.price_idr)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'course_detail', slug: featuredCourse.slug })}
                      className="btn-micro lf-shadow-sm inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 border-[var(--outline)] bg-[var(--secondary-solid)] px-4 py-2 text-xs font-bold text-[var(--secondary-text-on-solid)]"
                    >
                      Lihat Silabus
                      <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3 py-8 text-center text-xs text-[var(--text-helper)]">
                  <div className="mx-auto h-10 w-10 animate-pulse rounded-full bg-[var(--bg-interactive)]" />
                  <p>Memuat sorotan program unggulan...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Soft-Selling Authority & Informative Comparison Data */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--script-accent)]">
              Pendekatan Berbasis Data &amp; Praktik
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-extrabold text-[var(--text-primary)]">
              Kenapa banyak peserta berhenti di bab pertama?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Bukan karena kurang niat, melainkan karena materi konvensional terpisah dari alat praktiknya. Berikut perbedaan nyata cara belajar di EduMaster Digital:
            </p>
          </div>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          <Reveal delay={1}>
            <div className="h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-helper)]">
                Pola Belajar Konvensional
              </p>
              <ul className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
                {[
                  'Materi hanya berupa PDF statis atau video panjang tanpa panduan eksekusi.',
                  'Catatan praktik tersebar di kertas atau file terpisah yang mudah hilang.',
                  'Sulit mengukur sejauh mana progres implementasi di bisnis atau tim.',
                  'Harus mencari ulang link materi setiap kali berganti perangkat.'
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--text-helper)]/60" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={2}>
            <div className="lf-shadow h-full rounded-2xl border-2 border-[var(--outline)] bg-[var(--bg-interactive)] p-6">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--script-accent)]">
                Sistem EduMaster Digital
              </p>
              <ul className="mt-4 space-y-3 text-sm font-medium text-[var(--text-primary)]">
                {[
                  'Setiap bab terstruktur rapi (4–7 menit baca/tonton) + aksi langsung.',
                  'Lembar kerja interaktif, checklist, & Weighted Scorecard langsung di dalam modul.',
                  'Progres & jawaban tersinkronisasi aman ke Dashboard Peserta & Google Sheets.',
                  'Akses 1-klik lewat Akun Google atau Username & Password dari HP maupun laptop.'
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--secondary-solid)] text-[var(--secondary-text-on-solid)]">
                      <Check size={12} aria-hidden="true" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 3: Live Informative Course Catalog (#katalog-program) */}
      <section id="katalog-program" className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
        <Reveal>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--script-accent)]">
                Katalog Program Live
              </p>
              <h2 className="mt-1 font-editorial text-3xl font-extrabold text-[var(--text-primary)]">
                Pilih Program yang Sesuai Prioritas Anda
              </h2>
            </div>
            <p className="text-xs font-semibold text-[var(--text-helper)]">
              Menampilkan <strong className="tabular-nums text-[var(--text-primary)]">{filtered.length}</strong> dari{' '}
              <strong className="tabular-nums text-[var(--text-primary)]">{courses.length}</strong> program
            </p>
          </div>
        </Reveal>

        {/* Search & Filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor="catalog-search" className="sr-only">
              Cari kursus atau WebBook
            </label>
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-helper)]"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul, topik, atau instruktur..."
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] pl-10 pr-4 text-base text-[var(--text-primary)] sm:text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter kategori"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 text-sm font-semibold text-[var(--text-primary)]"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  Kategori: {c}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter tingkat"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 text-sm font-semibold text-[var(--text-primary)]"
            >
              {levels.map((l) => (
                <option key={l} value={l}>
                  Tingkat: {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl bg-[var(--bg-interactive)]" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
            <p className="text-sm font-bold text-[var(--danger-soft-text)]">{error}</p>
            <button
              type="button"
              onClick={() => void loadCourses()}
              className="btn-micro mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--bg-base)] px-4 py-2 text-xs font-bold"
            >
              <RefreshCw size={14} aria-hidden="true" />
              Coba Lagi
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-helper)]">
            Tidak ada program yang cocok dengan pencarian Anda.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course, idx) => (
              <Reveal key={course.id} delay={((idx % 3) + 1) as 1 | 2 | 3}>
                <article className="card-interactive flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <div className="relative aspect-[16/10] overflow-hidden bg-[var(--bg-interactive)]">
                    <img
                      src={getSafeCourseThumb(course)}
                      alt={course.title}
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (course.thumbnail_file_id && !target.dataset.fb) {
                          target.dataset.fb = '1';
                          target.src = driveImageFallbackUrl(course.thumbnail_file_id);
                        } else {
                          target.src = createSvgFallbackDataUri(course.title);
                        }
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full border border-[var(--outline)] bg-[var(--bg-surface)]/95 px-2.5 py-0.5 text-[11px] font-bold text-[var(--text-primary)] backdrop-blur-sm">
                      {course.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-helper)]">
                      <span>{course.level}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} aria-hidden="true" />
                        {formatDurationMinutes(course.duration_minutes)}
                      </span>
                    </div>
                    <h3 className="mt-2 line-clamp-2 font-editorial text-lg font-extrabold text-[var(--text-primary)]">
                      {course.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {course.summary}
                    </p>
                    <p className="mt-3 text-xs text-[var(--text-helper)]">
                      Pengajar: <strong className="text-[var(--text-primary)]">{course.instructor_name}</strong>
                    </p>
                    <div className="mt-auto flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                      <div>
                        {Number(course.compare_at_price_idr || 0) > Number(course.price_idr || 0) && (
                          <span className="block text-[11px] font-semibold line-through tabular-nums text-[var(--text-helper)]">
                            {formatCurrencyIdr(Number(course.compare_at_price_idr))}
                          </span>
                        )}
                        <span className="font-editorial text-lg font-extrabold tabular-nums text-[var(--text-primary)]">
                          {formatCurrencyIdr(course.price_idr)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate({ view: 'course_detail', slug: course.slug })}
                        className="btn-micro lf-shadow-sm lf-press inline-flex min-h-[40px] items-center gap-1 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-text-on-solid)]"
                      >
                        Detail Program
                        <ChevronRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 4: 3-Step Workflow + Smooth FAQ Accordion */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <Reveal>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--script-accent)]">
                Alur Belajar Tanpa Ribet
              </p>
              <h2 className="mt-1 font-editorial text-2xl font-extrabold text-[var(--text-primary)]">
                3 Langkah Mulai Hari Ini
              </h2>
            </Reveal>
            {[
              {
                step: '01',
                title: 'Coba Pratinjau Gratis & Pilih Program',
                desc: 'Pelajari silabus dan buka pratinjau Bab 1 gratis untuk memastikan materinya relevan dengan kebutuhan Anda.'
              },
              {
                step: '02',
                title: 'Daftar & Masuk via Google / Akun Peserta',
                desc: 'Login praktis dengan Akun Google atau Username & Password. Pendaftaran Anda langsung tertaut otomatis.'
              },
              {
                step: '03',
                title: 'Praktikkan & Simpan Lembar Kerja',
                desc: 'Isi checklist, audit, dan scorecard langsung di ruang belajar — seluruh progres tersimpan aman lintas perangkat.'
              }
            ].map((s, i) => (
              <Reveal key={s.step} delay={((i % 3) + 1) as 1 | 2 | 3}>
                <div className="card-interactive flex gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] font-mono text-xs font-extrabold text-[var(--accent-text-on-solid)]">
                    {s.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-[var(--text-primary)]">{s.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{s.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="space-y-3 lg:col-span-7">
            <Reveal>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--script-accent)]">
                Pertanyaan Umum
              </p>
              <h2 className="mt-1 font-editorial text-2xl font-extrabold text-[var(--text-primary)]">
                Hal yang Sering Ditanyakan Peserta
              </h2>
            </Reveal>
            <div className="space-y-2.5 pt-1">
              {LANDING_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--outline)]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-bold text-[var(--text-primary)]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className={`shrink-0 text-[var(--script-accent)] transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <div className="accordion-content" data-open={isOpen ? 'true' : 'false'}>
                      <div className="accordion-inner">
                        <p className="border-t border-[var(--border-subtle)] px-5 py-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: Soft-Selling Closing CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="lf-shadow flex flex-col items-start justify-between gap-6 rounded-3xl border-2 border-[var(--outline)] bg-[var(--secondary-solid)] p-7 text-[var(--secondary-text-on-solid)] sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl space-y-2">
              <p className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-solid)]">
                <ShieldCheck size={14} aria-hidden="true" />
                Siap Mulai Tanpa Tekanan
              </p>
              <h2 className="font-editorial text-2xl font-extrabold sm:text-3xl">
                Mulai dari satu bab hari ini, rasakan bedanya sistem yang terarah.
              </h2>
              <p className="text-sm opacity-90">
                Buat akun peserta gratis dalam 30 detik dengan Google atau Username &amp; Password untuk menyimpan progres belajar Anda.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenStudentPortal}
                className="btn-micro lf-shadow-sm inline-flex min-h-[46px] items-center gap-2 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-extrabold text-[var(--accent-text-on-solid)]"
              >
                <Layers size={16} aria-hidden="true" />
                Masuk / Daftar Peserta
              </button>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};

/* ---------- S02: Detail Kursus & Silabus (/courses/:slug) ---------- */
const CourseDetailScreen: React.FC<{
  slug: string;
  onNavigate: (r: PublicRoute) => void;
}> = ({ slug, onNavigate }) => {
  const [course, setCourse] = useState<CourseRecord | null>(null);
  const [modules, setModules] = useState<ModuleRecord[]>([]);
  const [previewMod, setPreviewMod] = useState<ModuleRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      const res = await callGas<{ course: CourseRecord; modules: ModuleRecord[] }>(
        'courses.get',
        { slug },
        { includeAuth: false }
      );
      if (isGasOk(res) && res.data) {
        setCourse(res.data.course);
        setModules(res.data.modules || []);
        const firstFree = (res.data.modules || []).find((m) => m.is_free_preview && (m.video_embed_url || (m.content_type === 'WEBBOOK' && m.content_html)));
        setPreviewMod(firstFree || null);
      } else {
        setError(res.message || 'Kursus tidak ditemukan.');
      }
      setLoading(false);
    };
    void load();
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
        <div className="h-8 w-40 animate-pulse rounded-xl bg-[var(--bg-interactive)]" />
        <div className="h-64 animate-pulse rounded-2xl bg-[var(--bg-interactive)]" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-base font-bold text-[var(--text-primary)]">{error || 'Kursus tidak ditemukan.'}</p>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'catalog' })}
          className="lf-shadow-sm lf-press mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-4 py-2 text-sm font-bold text-[var(--accent-text-on-solid)]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Kembali ke Katalog
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'catalog' })}
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Kembali ke Katalog Kursus
      </button>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-[var(--bg-interactive)] px-3 py-0.5 font-bold text-[var(--text-primary)]">
                {course.category}
              </span>
              <span className="font-medium text-[var(--text-helper)]">{course.level}</span>
              <span className="tabular-nums text-[var(--text-helper)]">
                • {formatDurationMinutes(course.duration_minutes)}
              </span>
            </div>
            <h1 className="mt-3 font-editorial text-3xl font-extrabold text-[var(--text-primary)]">
              {course.title}
            </h1>
            <p className="mt-2 text-sm text-[var(--text-helper)]">
              Pengajar: <span className="font-bold text-[var(--text-primary)]">{course.instructor_name}</span>
            </p>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">{course.summary}</p>
          </div>

          {previewMod && previewMod.content_type === 'WEBBOOK' && previewMod.content_html ? (
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--script-accent)]">
                Pratinjau Gratis WebBook — Modul {previewMod.module_order}
              </p>
              <WebBookReader
                moduleId={previewMod.id}
                title={previewMod.title}
                contentHtml={previewMod.content_html}
                readOnlyPreview
              />
            </div>
          ) : previewMod && previewMod.video_embed_url ? (
            <div className="overflow-hidden rounded-2xl border-2 border-[var(--outline)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)]">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-interactive)] px-4 py-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
                  Pratinjau Gratis — Modul {previewMod.module_order}
                </span>
                <span className="text-xs font-semibold text-[var(--text-secondary)]">{previewMod.title}</span>
              </div>
              <div className="aspect-video w-full bg-[#142218]">
                <iframe
                  src={previewMod.video_embed_url}
                  title={`Pratinjau ${previewMod.title}`}
                  className="h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          ) : null}

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="font-editorial text-xl font-extrabold text-[var(--text-primary)]">
              Silabus Pembelajaran ({modules.length} Modul)
            </h2>
            {modules.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--text-helper)]">Modul pembelajaran sedang disiapkan.</p>
            ) : (
              <ol className="mt-4 divide-y divide-[var(--border-subtle)]">
                {modules.map((m) => (
                  <li key={m.id} className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--text-primary)]">
                        <span className="mr-2 font-mono text-xs tabular-nums text-[var(--script-accent)]">
                          {String(m.module_order).padStart(2, '0')}
                        </span>
                        {m.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{m.description}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-xs tabular-nums text-[var(--text-helper)]">
                        {formatDurationMinutes(m.duration_minutes)}
                      </span>
                      {m.is_free_preview && m.video_embed_url ? (
                        <button
                          type="button"
                          onClick={() => setPreviewMod(m)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[var(--outline)] bg-[var(--bg-interactive)] px-3 py-1 text-xs font-bold text-[var(--text-primary)]"
                        >
                          <PlayCircle size={14} aria-hidden="true" />
                          Pratinjau
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-helper)]">
                          <Lock size={14} aria-hidden="true" />
                          Terkunci
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="lf-shadow sticky top-20 space-y-5 rounded-2xl border-2 border-[var(--outline)] bg-[var(--bg-surface)] p-6">
            <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-interactive)]">
              <img
                src={getSafeCourseThumb(course)}
                alt={course.title}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = createSvgFallbackDataUri(course.title);
                }}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--text-helper)]">Biaya Pendaftaran</p>
              <p className="mt-1 font-editorial text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                {formatCurrencyIdr(course.price_idr)}
              </p>
            </div>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[var(--success-solid)]" aria-hidden="true" />
                Akses {modules.length} modul video terstruktur
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[var(--success-solid)]" aria-hidden="true" />
                Unduhan materi digital pendukung
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[var(--success-solid)]" aria-hidden="true" />
                Pelacakan progres belajar mandiri
              </li>
            </ul>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'enroll', courseId: course.id })}
              className="lf-shadow-sm lf-press inline-flex min-h-[46px] w-full items-center justify-center rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-bold text-[var(--accent-text-on-solid)]"
            >
              Daftar Kursus Ini
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'learn_portal' })}
              className="block w-full text-center text-xs font-semibold text-[var(--text-helper)] underline hover:text-[var(--text-primary)]"
            >
              Sudah mendaftar? Cek status di Portal Siswa
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

/* ---------- S03: Pendaftaran Mandiri & Unggah Bukti (/enroll/:courseId) ---------- */
const EnrollScreen: React.FC<{
  courseId: string;
  onNavigate: (r: PublicRoute) => void;
  onToast: (variant: ToastVariant, title: string, description?: string) => void;
}> = ({ courseId, onNavigate, onToast }) => {
  const [course, setCourse] = useState<CourseRecord | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const savedStd = getStudentSession()?.student;
  const [studentName, setStudentName] = useState(savedStd?.full_name || '');
  const [studentEmail, setStudentEmail] = useState(savedStd?.email || '');
  const [studentWhatsapp, setStudentWhatsapp] = useState(savedStd?.whatsapp || '');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount_idr: number } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [includeOrderBump, setIncludeOrderBump] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdEnrollment, setCreatedEnrollment] = useState<{
    id: string;
    tracking_token: string;
    uploadNonce: string;
    payment_status: string;
  } | null>(null);

  useEffect(() => {
    const loadCourse = async () => {
      const res = await callGas<{ course: CourseRecord }>(
        'courses.get',
        { id: courseId },
        { includeAuth: false }
      );
      if (isGasOk(res) && res.data) {
        setCourse(res.data.course);
      }
    };
    void loadCourse();
  }, [courseId]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    const res = await callGas<{
      id: string;
      tracking_token: string;
      uploadNonce: string;
      payment_status: string;
    }>(
      'enrollments.create',
      {
        course_id: courseId,
        student_name: studentName.trim(),
        student_email: studentEmail.trim(),
        student_whatsapp: studentWhatsapp.trim(),
        coupon_code: appliedCoupon ? appliedCoupon.code : '',
        include_order_bump: includeOrderBump,
        affiliate_code: getSavedAttribution().affiliate_code,
        utm_source: getSavedAttribution().utm_source,
        utm_campaign: getSavedAttribution().utm_campaign
      },
      getStudentSession() ? { authRole: 'student' } : { includeAuth: false }
    );

    setSubmitting(false);
    if (isGasOk(res) && res.data) {
      setCreatedEnrollment(res.data);
      setStep(2);
      onToast('success', 'Data pendaftaran tersimpan', 'Lanjutkan mengunggah bukti pembayaran.');
    } else {
      setErrorMsg(res.message || 'Pendaftaran gagal. Periksa kembali isian Anda.');
    }
  };

  const copyToken = async () => {
    if (!createdEnrollment) return;
    try {
      await navigator.clipboard.writeText(createdEnrollment.tracking_token);
      onToast('success', 'Kode akses disalin', 'Simpan kode ini untuk masuk ke Ruang Belajar.');
    } catch {
      onToast('info', 'Salin manual', 'Pilih dan salin kode akses di kotak yang tersedia.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'catalog' })}
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Kembali ke Katalog
      </button>

      {/* Stepper */}
      <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
        {[
          { num: 1, label: '1. Data Pendaftaran' },
          { num: 2, label: '2. Unggah Bukti Bayar' },
          { num: 3, label: '3. Konfirmasi & Kode Akses' }
        ].map((s) => (
          <span
            key={s.num}
            className={`rounded-full border px-3.5 py-1 ${
              step === s.num
                ? 'border-[var(--outline)] bg-[var(--accent-solid)] text-[var(--accent-text-on-solid)]'
                : step > s.num
                ? 'border-[var(--success-solid)]/30 bg-[var(--success-soft-bg)] text-[var(--success-soft-text)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-helper)]'
            }`}
          >
            {s.label}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lf-shadow rounded-2xl border-2 border-[var(--outline)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
          {step === 1 && (
            <form onSubmit={handleRegister} className="space-y-4">
              <h1 className="font-editorial text-2xl font-extrabold text-[var(--text-primary)]">
                Formulir Pendaftaran Mandiri
              </h1>
              <div>
                <label htmlFor="enroll-name" className="block text-sm font-semibold text-[var(--text-primary)]">
                  Nama Lengkap
                </label>
                <input
                  id="enroll-name"
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 text-base text-[var(--text-primary)] sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="enroll-email" className="block text-sm font-semibold text-[var(--text-primary)]">
                  Email Aktif
                </label>
                <input
                  id="enroll-email"
                  type="email"
                  required
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 text-base text-[var(--text-primary)] sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="enroll-wa" className="block text-sm font-semibold text-[var(--text-primary)]">
                  Nomor WhatsApp
                </label>
                <input
                  id="enroll-wa"
                  type="tel"
                  required
                  value={studentWhatsapp}
                  onChange={(e) => setStudentWhatsapp(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 text-base text-[var(--text-primary)] sm:text-sm"
                />
              </div>

              {errorMsg && (
                <div role="alert" className="rounded-xl bg-[var(--danger-soft-bg)] p-3 text-xs font-semibold text-[var(--danger-soft-text)]">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="lf-shadow-sm lf-press inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-bold text-[var(--accent-text-on-solid)] disabled:opacity-50"
              >
                {submitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                Lanjut ke Unggah Bukti Pembayaran
              </button>
            </form>
          )}

          {step === 2 && createdEnrollment && (
            <div className="space-y-5">
              <div>
                <h1 className="font-editorial text-2xl font-extrabold text-[var(--text-primary)]">
                  Unggah Bukti Pembayaran
                </h1>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  ID Pendaftaran:{' '}
                  <span className="font-mono font-bold text-[var(--text-primary)]">
                    {createdEnrollment.id}
                  </span>
                </p>
              </div>

              <ImageUploader
                entity="ENROLLMENTS"
                entityId={createdEnrollment.id}
                uploadNonce={createdEnrollment.uploadNonce}
                mode="image"
                label="Foto / Screenshot Bukti Transfer (JPEG/PNG)"
                helperText="Gambar otomatis dikompresi maks. 1 MB dan disimpan privat di Google Drive (Gate U-10)."
                isPrivate
                onSuccess={(res) => {
                  setCreatedEnrollment((prev) =>
                    prev
                      ? { ...prev, payment_status: res.payment_status || 'WAITING_VERIFICATION' }
                      : prev
                  );
                  setStep(3);
                  onToast('success', 'Bukti pembayaran diterima', 'Menunggu verifikasi Admin.');
                }}
              />
            </div>
          )}

          {step === 3 && createdEnrollment && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h1 className="font-editorial text-2xl font-extrabold text-[var(--text-primary)]">
                  Pendaftaran &amp; Bukti Terkirim
                </h1>
                <StatusBadge status={createdEnrollment.payment_status} />
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                Simpan <strong>Kode Akses (Tracking Token)</strong> di bawah ini dengan aman. Kode
                ini digunakan untuk memeriksa status verifikasi pembayaran dan membuka Ruang Belajar
                setelah disetujui Admin.
              </p>
              <div className="rounded-xl border-2 border-[var(--outline)] bg-[var(--bg-interactive)] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Kode Akses Siswa (tracking_token)
                </p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <code className="break-all font-mono text-sm font-bold text-[var(--text-primary)]">
                    {createdEnrollment.tracking_token}
                  </code>
                  <button
                    type="button"
                    onClick={() => void copyToken()}
                    className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-base)]"
                  >
                    <Copy size={14} aria-hidden="true" />
                    Salin Kode
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'learn_portal' })}
                className="lf-shadow-sm lf-press inline-flex min-h-[46px] w-full items-center justify-center rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-bold text-[var(--accent-text-on-solid)]"
              >
                Pantau Status di Portal Siswa
              </button>
            </div>
          )}
        </div>

        <aside className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)] lg:col-span-5">
          <h2 className="font-editorial text-lg font-extrabold text-[var(--text-primary)]">
            Ringkasan Kursus &amp; Pembayaran
          </h2>
          {course ? (
            <div className="space-y-3 text-sm">
              <p className="font-bold text-[var(--text-primary)]">{course.title}</p>
              <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                <label htmlFor="checkout-coupon" className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <Tag size={13} aria-hidden="true" />
                  Kode Kupon Diskon (Opsional)
                </label>
                <div className="flex gap-2">
                  <input
                    id="checkout-coupon"
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="mis. RADAR20"
                    className="min-h-[38px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 font-mono text-xs uppercase"
                  />
                  <button
                    type="button"
                    disabled={validatingCoupon || !couponInput.trim()}
                    onClick={async () => {
                      setValidatingCoupon(true);
                      const cRes = await callGas<{ code: string; discount_idr: number }>(
                        'coupons.validate',
                        { code: couponInput.trim().toUpperCase(), course_id: course.id },
                        { includeAuth: false }
                      );
                      setValidatingCoupon(false);
                      if (isGasOk(cRes) && cRes.data) {
                        setAppliedCoupon({ code: cRes.data.code, discount_idr: cRes.data.discount_idr });
                        onToast('success', `Kupon ${cRes.data.code} diterapkan`, `Hemat ${formatCurrencyIdr(cRes.data.discount_idr)}`);
                      } else {
                        setAppliedCoupon(null);
                        onToast('error', 'Kupon tidak berlaku', cRes.message);
                      }
                    }}
                    className="min-h-[38px] rounded-lg border border-[var(--outline)] bg-[var(--bg-interactive)] px-3 text-xs font-bold text-[var(--text-primary)] disabled:opacity-50"
                  >
                    {validatingCoupon ? '...' : 'Terapkan'}
                  </button>
                </div>
              </div>

              {course.order_bump_course_id && Number(course.order_bump_price_idr || 0) > 0 && (
                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border-2 border-dashed border-[var(--outline)] bg-[var(--bg-interactive)] p-3 text-xs">
                  <input
                    type="checkbox"
                    checked={includeOrderBump}
                    onChange={(e) => setIncludeOrderBump(e.target.checked)}
                    className="mt-0.5 h-4 w-4"
                  />
                  <span>
                    <strong className="block text-[var(--text-primary)]">
                      Penawaran Spesial 1-Klik (+{formatCurrencyIdr(Number(course.order_bump_price_idr))})
                    </strong>
                    Tambahkan paket pendamping eksklusif langsung dalam transaksi ini.
                  </span>
                </label>
              )}

              <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-helper)]">Harga Program</span>
                  <span className="tabular-nums font-semibold">{formatCurrencyIdr(course.price_idr)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex items-center justify-between text-xs text-[var(--script-accent)]">
                    <span>Diskon ({appliedCoupon.code})</span>
                    <span className="tabular-nums font-bold">-{formatCurrencyIdr(appliedCoupon.discount_idr)}</span>
                  </div>
                )}
                {includeOrderBump && Number(course.order_bump_price_idr || 0) > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-helper)]">Order Bump</span>
                    <span className="tabular-nums font-semibold">+{formatCurrencyIdr(Number(course.order_bump_price_idr))}</span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2">
                  <span className="font-bold text-[var(--text-primary)]">Total Bayar</span>
                  <span className="font-editorial text-lg font-extrabold tabular-nums text-[var(--text-primary)]">
                    {formatCurrencyIdr(
                      Math.max(
                        0,
                        Number(course.price_idr || 0) -
                          (appliedCoupon ? appliedCoupon.discount_idr : 0) +
                          (includeOrderBump ? Number(course.order_bump_price_idr || 0) : 0)
                      )
                    )}
                  </span>
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-interactive)] p-3.5 text-xs text-[var(--text-secondary)]">
                <p className="font-bold text-[var(--text-primary)]">Rekening Tujuan Transfer</p>
                <p className="mt-1 font-mono font-semibold">{'{{REKENING_PEMBAYARAN}}'}</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[var(--text-helper)]">Memuat detail kursus...</p>
          )}
        </aside>
      </div>
    </div>
  );
};

/* ---------- S04: Portal Cek Status & Akses Siswa (/learn) ---------- */
const LearnPortalScreen: React.FC<{ onNavigate: (r: PublicRoute) => void; onOpenStudentPortal: () => void }> = ({ onNavigate, onOpenStudentPortal }) => {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<{
    enrollment: EnrollmentRecord;
    progress: ProgressSummary;
  } | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = token.trim();
    if (!clean) return;
    setLoading(true);
    setErrorMsg('');
    setResult(null);

    const res = await callGas<{ enrollment: EnrollmentRecord; progress: ProgressSummary }>(
      'enrollments.track',
      { tracking_token: clean },
      { includeAuth: false }
    );

    setLoading(false);
    if (isGasOk(res) && res.data) {
      setResult(res.data);
    } else {
      const retryNote = res.meta?.retryAfterSeconds
        ? ` Coba lagi dalam ${res.meta.retryAfterSeconds} detik.`
        : '';
      setErrorMsg((res.message || 'Kode akses tidak ditemukan.') + retryNote);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6 px-4 py-10 sm:px-6">
      <div className="lf-shadow rounded-2xl border-2 border-[var(--outline)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[var(--outline)] bg-[var(--accent-solid)] text-[var(--accent-text-on-solid)]">
          <KeyRound size={20} aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-editorial text-2xl font-extrabold text-[var(--text-primary)]">
          Masuk Ruang Belajar &amp; Cek Status
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Masukkan kode akses (<code className="font-mono text-xs">tracking_token</code>), atau{' '}
          <button type="button" onClick={onOpenStudentPortal} className="font-bold text-[var(--script-accent)] underline">
            masuk dengan Akun Google / Username &amp; Password
          </button>{' '}
          untuk membuka Dashboard Peserta.
        </p>

        <form onSubmit={handleLookup} className="mt-5 space-y-4">
          <div>
            <label htmlFor="tracking-token-input" className="block text-sm font-semibold text-[var(--text-primary)]">
              Kode Akses Siswa
            </label>
            <input
              id="tracking-token-input"
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 font-mono text-base text-[var(--text-primary)] sm:text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="lf-shadow-sm lf-press inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-bold text-[var(--accent-text-on-solid)] disabled:opacity-50"
          >
            {loading && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            Periksa Status &amp; Masuk
          </button>
        </form>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl bg-[var(--danger-soft-bg)] p-3.5 text-xs font-semibold text-[var(--danger-soft-text)]"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)]">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-mono text-xs text-[var(--text-helper)]">{result.enrollment.id}</p>
              <h2 className="mt-1 font-editorial text-xl font-extrabold text-[var(--text-primary)]">
                {result.enrollment.course_title}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">{result.enrollment.student_name}</p>
            </div>
            <StatusBadge status={result.enrollment.payment_status} />
          </div>

          {result.enrollment.payment_status === 'REJECTED' && result.enrollment.admin_notes && (
            <div className="rounded-xl bg-[var(--danger-soft-bg)] p-3.5 text-xs text-[var(--danger-soft-text)]">
              <p className="font-bold">Catatan Admin:</p>
              <p className="mt-1">{result.enrollment.admin_notes}</p>
            </div>
          )}

          {result.enrollment.payment_status === 'APPROVED' && (
            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
                <span>Progres Belajar</span>
                <span className="tabular-nums font-bold text-[var(--text-primary)]">
                  {result.progress.completed_modules}/{result.progress.total_modules} Modul (
                  {result.progress.progress_percent}%)
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[var(--bg-interactive)]">
                <div
                  className="h-full bg-[var(--secondary-solid)]"
                  style={{ width: `${result.progress.progress_percent}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'learn_workspace', token: token.trim() })}
                className="lf-shadow-sm lf-press inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-bold text-[var(--accent-text-on-solid)]"
              >
                <PlayCircle size={18} aria-hidden="true" />
                Buka Ruang Belajar
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ---------- S05: Ruang Belajar & Pemutar Modul Video (/learn/:courseId) ---------- */
const LearningWorkspaceScreen: React.FC<{
  token?: string;
  enrollmentId?: string;
  onNavigate: (r: PublicRoute) => void;
  onOpenStudentPortal: () => void;
  onToast: (variant: ToastVariant, title: string, description?: string) => void;
}> = ({ token, enrollmentId, onNavigate, onOpenStudentPortal, onToast }) => {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [course, setCourse] = useState<CourseRecord | null>(null);
  const [modules, setModules] = useState<ModuleRecord[]>([]);
  const [modQuery, setModQuery] = useState('');
  const [progress, setProgress] = useState<ProgressSummary>({
    completed_modules: 0,
    total_modules: 0,
    progress_percent: 0
  });
  const [activeModId, setActiveModId] = useState<string>('');
  const [savingProgress, setSavingProgress] = useState(false);
  const [enrMeta, setEnrMeta] = useState<{
    id: string;
    student_name: string;
    student_email?: string;
    certificate_number?: string;
    certificate_issued_at?: string;
  } | null>(null);
  const [showCertModal, setShowCertModal] = useState(false);

  useEffect(() => {
    const loadWorkspace = async () => {
      setLoading(true);
      setErrorMsg('');
      const useStudentSession = Boolean(enrollmentId && !token);
      const res = await callGas<{
        enrollment?: {
          id: string;
          student_name: string;
          student_email?: string;
          certificate_number?: string;
          certificate_issued_at?: string;
        };
        course: CourseRecord;
        modules: ModuleRecord[];
        progress: ProgressSummary;
      }>(
        'learning.workspace',
        useStudentSession ? { enrollment_id: enrollmentId } : { tracking_token: token },
        useStudentSession ? { authRole: 'student' } : { includeAuth: false }
      );

      if (isGasOk(res) && res.data) {
        if (res.data.enrollment) setEnrMeta(res.data.enrollment);
        setCourse(res.data.course);
        const mods = res.data.modules || [];
        setModules(mods);
        setProgress(res.data.progress);
        if (mods.length > 0) setActiveModId(mods[0].id);
      } else {
        setErrorMsg(res.message || 'Gagal membuka ruang belajar.');
      }
      setLoading(false);
    };
    void loadWorkspace();
  }, [token, enrollmentId]);

  const activeModule = modules.find((m) => m.id === activeModId) || modules[0] || null;
  const filteredModules = modules.filter((m) =>
    modQuery.trim() ? m.title.toLowerCase().includes(modQuery.trim().toLowerCase()) : true
  );

  const toggleModuleCompletion = async (mod: ModuleRecord) => {
    const nextStatus = mod.completion_status === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED';
    const nextPercent = nextStatus === 'COMPLETED' ? 100 : 50;
    setSavingProgress(true);

    const useStudentSession = Boolean(enrollmentId && !token);
    const res = await callGas<{ progress: ProgressSummary; certificate_number?: string }>(
      'progress.record',
      {
        ...(useStudentSession ? { enrollment_id: enrollmentId } : { tracking_token: token }),
        module_id: mod.id,
        completion_status: nextStatus,
        watched_percent: nextPercent
      },
      useStudentSession ? { authRole: 'student' } : { includeAuth: false }
    );

    setSavingProgress(false);
    if (isGasOk(res) && res.data) {
      setProgress(res.data.progress);
      if (res.data.certificate_number) {
        setEnrMeta((prev) => (prev ? { ...prev, certificate_number: res.data?.certificate_number } : prev));
      }
      setModules((prev) =>
        prev.map((item) =>
          item.id === mod.id
            ? { ...item, completion_status: nextStatus, watched_percent: nextPercent }
            : item
        )
      );
      onToast(
        'success',
        nextStatus === 'COMPLETED' ? 'Modul ditandai selesai' : 'Status modul diperbarui'
      );
    } else {
      onToast('error', 'Gagal menyimpan progres', res.message);
    }
  };

  const saveWorksheetAnswers = async (mod: ModuleRecord, answersJson: string) => {
    const currentStatus = mod.completion_status === 'COMPLETED' ? 'COMPLETED' : 'IN_PROGRESS';
    const currentPercent = currentStatus === 'COMPLETED' ? 100 : Math.max(50, mod.watched_percent || 50);
    setSavingProgress(true);

    const useStudentSession = Boolean(enrollmentId && !token);
    const res = await callGas<{ progress: ProgressSummary }>(
      'progress.record',
      {
        ...(useStudentSession ? { enrollment_id: enrollmentId } : { tracking_token: token }),
        module_id: mod.id,
        completion_status: currentStatus,
        watched_percent: currentPercent,
        worksheet_answers_json: answersJson
      },
      useStudentSession ? { authRole: 'student' } : { includeAuth: false }
    );

    setSavingProgress(false);
    if (isGasOk(res) && res.data) {
      setProgress(res.data.progress);
      setModules((prev) =>
        prev.map((item) =>
          item.id === mod.id
            ? {
                ...item,
                completion_status: currentStatus,
                watched_percent: currentPercent,
                worksheet_answers_json: answersJson
              }
            : item
        )
      );
      onToast('success', 'Jawaban tersimpan ke Google Sheets', 'Progres lembar kerja Anda aman tersinkronisasi.');
    } else {
      onToast('error', 'Gagal menyimpan jawaban', res.message);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-[var(--bg-interactive)]" />
        <div className="aspect-video animate-pulse rounded-2xl bg-[var(--bg-interactive)]" />
      </div>
    );
  }

  if (errorMsg || !course) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <p className="text-sm font-bold text-[var(--danger-soft-text)]">{errorMsg}</p>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'learn_portal' })}
          className="lf-shadow-sm lf-press mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-4 py-2 text-sm font-bold text-[var(--accent-text-on-solid)]"
        >
          Kembali ke Portal Siswa
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() =>
              getStudentSession() ? onOpenStudentPortal() : onNavigate({ view: 'learn_portal' })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-helper)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            {getStudentSession() ? 'Kembali ke Dashboard Peserta' : 'Portal Siswa'}
          </button>
          <h1 className="mt-1 font-editorial text-2xl font-extrabold text-[var(--text-primary)]">
            {course.title}
          </h1>
          <p className="font-script text-xl font-bold text-[var(--script-accent)]">
            Selesaikan 1 modul hari ini untuk menjaga ritme belajarmu.
          </p>
        </div>
        <div className="w-full space-y-1.5 sm:w-64">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-[var(--text-helper)]">Progres Kursus</span>
            <span className="tabular-nums text-[var(--text-primary)]">
              {progress.completed_modules}/{progress.total_modules} • {progress.progress_percent}%
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[var(--bg-interactive)]">
            <div
              className="h-full bg-[var(--secondary-solid)]"
              style={{ width: `${progress.progress_percent}%` }}
            />
          </div>
        </div>
      </div>

      {!activeModule ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-helper)]">
          Belum ada modul aktif pada kursus ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            {progress.progress_percent >= 100 && enrMeta?.certificate_number && (
              <div className="lf-shadow flex flex-col gap-3 rounded-2xl border-2 border-[var(--outline)] bg-[var(--bg-interactive)] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--outline)] bg-[var(--accent-solid)] text-[var(--accent-text-on-solid)]">
                    <Award size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-[var(--text-primary)]">
                      Selamat! E-Certificate Anda Telah Terbit
                    </p>
                    <p className="font-mono text-xs text-[var(--script-accent)]">
                      No. Seri: {enrMeta.certificate_number}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCertModal(true)}
                  className="btn-micro lf-shadow-sm inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-4 py-2 text-xs font-bold text-[var(--accent-text-on-solid)]"
                >
                  <Award size={14} aria-hidden="true" />
                  Buka &amp; Cetak Sertifikat
                </button>
              </div>
            )}

            {activeModule.is_locked_drip ? (
              <div className="lf-shadow flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--outline)] bg-[var(--bg-surface)] px-6 py-16 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-interactive)] text-[var(--script-accent)]">
                  <Lock size={22} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-editorial text-xl font-extrabold text-[var(--text-primary)]">
                  Materi Terjadwal (Drip Content)
                </h3>
                <p className="mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
                  Modul ini akan terbuka otomatis pada{' '}
                  <strong>
                    {activeModule.unlock_date_iso
                      ? new Date(activeModule.unlock_date_iso).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })
                      : `H+${activeModule.unlock_after_days}`}
                  </strong>{' '}
                  agar Anda dapat menyelesaikan praktik bab sebelumnya secara optimal.
                </p>
              </div>
            ) : activeModule.content_type === 'WEBBOOK' && activeModule.content_html ? (
              <div className="relative">
                <DynamicWatermark
                  studentName={enrMeta?.student_name}
                  studentEmail={enrMeta?.student_email}
                  enrollmentId={enrMeta?.id}
                />
                <WebBookReader
                  moduleId={activeModule.id}
                  title={activeModule.title}
                  contentHtml={activeModule.content_html}
                  initialAnswersJson={activeModule.worksheet_answers_json}
                  saving={savingProgress}
                  onSaveAnswers={(jsonStr) => saveWorksheetAnswers(activeModule, jsonStr)}
                />
              </div>
            ) : (
              <div className="lf-shadow relative aspect-video overflow-hidden rounded-2xl border-2 border-[var(--outline)] bg-[#142218]">
                <DynamicWatermark
                  studentName={enrMeta?.student_name}
                  studentEmail={enrMeta?.student_email}
                  enrollmentId={enrMeta?.id}
                />
                {activeModule.video_embed_url ? (
                  <iframe
                    src={activeModule.video_embed_url}
                    title={activeModule.title}
                    className="h-full w-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-[#C4D1C7]">
                    Tautan video belum tersedia untuk modul ini.
                  </div>
                )}
              </div>
            )}

            {enrMeta?.certificate_number && (
              <CertificateModal
                open={showCertModal}
                onClose={() => setShowCertModal(false)}
                certificateNumber={enrMeta.certificate_number}
                issuedAt={enrMeta.certificate_issued_at}
                studentName={enrMeta.student_name}
                courseTitle={course.title}
                instructorName={course.instructor_name}
              />
            )}

            <div className="flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-mono text-xs font-medium text-[var(--script-accent)]">
                  Modul {activeModule.module_order} • {formatDurationMinutes(activeModule.duration_minutes)}
                </p>
                <h2 className="mt-1 font-editorial text-xl font-extrabold text-[var(--text-primary)]">
                  {activeModule.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{activeModule.description}</p>
              </div>
              <button
                type="button"
                disabled={savingProgress}
                onClick={() => void toggleModuleCompletion(activeModule)}
                className={`lf-shadow-sm lf-press inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-[var(--outline)] px-4 py-2 text-sm font-bold ${
                  activeModule.completion_status === 'COMPLETED'
                    ? 'bg-[var(--secondary-solid)] text-[var(--secondary-text-on-solid)]'
                    : 'bg-[var(--accent-solid)] text-[var(--accent-text-on-solid)]'
                }`}
              >
                {savingProgress ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 size={16} aria-hidden="true" />
                )}
                {activeModule.completion_status === 'COMPLETED'
                  ? 'Modul Selesai'
                  : 'Tandai Modul Selesai'}
              </button>
            </div>

            {activeModule.material_file_url && (
              <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-interactive)] text-[var(--text-primary)]">
                    <FileText size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                      Materi Pendukung Modul
                    </p>
                    <p className="text-xs text-[var(--text-helper)]">
                      Berkas Google Drive privat untuk peserta terverifikasi
                    </p>
                  </div>
                </div>
                <a
                  href={activeModule.material_file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--bg-base)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
                >
                  <ExternalLink size={14} aria-hidden="true" />
                  Buka / Unduh Materi
                </a>
              </div>
            )}
          </div>

          <aside className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-4">
            <h2 className="px-2 font-editorial text-lg font-extrabold text-[var(--text-primary)]">
              Daftar Modul
            </h2>
            <div className="relative mt-3">
              <label htmlFor="side-module-search" className="sr-only">
                Cari modul
              </label>
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-helper)]"
                aria-hidden="true"
              />
              <input
                id="side-module-search"
                type="search"
                value={modQuery}
                onChange={(e) => setModQuery(e.target.value)}
                placeholder="Cari modul..."
                className="min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] pl-9 pr-3 text-base sm:text-sm"
              />
            </div>
            <ul className="mt-3 space-y-1.5">
              {filteredModules.map((m) => {
                const isActive = m.id === activeModule.id;
                const isDone = m.completion_status === 'COMPLETED';
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => setActiveModId(m.id)}
                      className={`flex min-h-[48px] w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'border-[var(--outline)] bg-[var(--bg-interactive)]'
                          : 'border-transparent hover:bg-[var(--bg-base)]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 shrink-0 ${
                          isDone ? 'text-[var(--success-solid)]' : 'text-[var(--text-helper)]'
                        }`}
                        aria-hidden="true"
                      >
                        {isDone ? <CheckCircle2 size={16} /> : <PlayCircle size={16} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          {m.module_order}. {m.title}
                        </p>
                        <p className="text-xs tabular-nums text-[var(--text-helper)]">
                          {formatDurationMinutes(m.duration_minutes)}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      )}
    </div>
  );
};
