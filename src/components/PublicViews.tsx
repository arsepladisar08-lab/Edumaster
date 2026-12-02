// FILE: src/components/PublicViews.tsx
// Covers Screens S01 (Catalog), S02 (Course Detail), S03 (Enrollment & Payment Proof),
// S04 (Student Status Portal), and S05 (Learning Workspace & Video Player)
import React, { useEffect, useState } from 'react';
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
  ChevronRight
} from 'lucide-react';
import { callGas, isGasOk } from '../lib/gasClient';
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

export type PublicRoute =
  | { view: 'catalog' }
  | { view: 'course_detail'; slug: string }
  | { view: 'enroll'; courseId: string }
  | { view: 'learn_portal' }
  | { view: 'learn_workspace'; token: string };

interface PublicViewsProps {
  route: PublicRoute;
  onNavigate: (next: PublicRoute) => void;
  onToast: (variant: ToastVariant, title: string, description?: string) => void;
}

function getSafeCourseThumb(course: CourseRecord): string {
  if (course.thumbnail_file_id) {
    return driveImageUrl(course.thumbnail_file_id, 640);
  }
  return MEDIA_PLACEHOLDERS.courseCover.url;
}

export const PublicViews: React.FC<PublicViewsProps> = ({ route, onNavigate, onToast }) => {
  if (route.view === 'catalog') {
    return <CatalogScreen onNavigate={onNavigate} />;
  }
  if (route.view === 'course_detail') {
    return <CourseDetailScreen slug={route.slug} onNavigate={onNavigate} />;
  }
  if (route.view === 'enroll') {
    return <EnrollScreen courseId={route.courseId} onNavigate={onNavigate} onToast={onToast} />;
  }
  if (route.view === 'learn_portal') {
    return <LearnPortalScreen onNavigate={onNavigate} />;
  }
  return <LearningWorkspaceScreen token={route.token} onNavigate={onNavigate} onToast={onToast} />;
};

/* ---------- S01: Katalog Kursus Publik (/) ---------- */
const CatalogScreen: React.FC<{ onNavigate: (r: PublicRoute) => void }> = ({ onNavigate }) => {
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');
  const [level, setLevel] = useState('Semua');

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

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:py-12">
      {/* Split Editorial Hero (DESIGN_VARIANCE=6) */}
      <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-solid)]">
            Platform Kursus Online Terstruktur
          </p>
          <h1 className="font-editorial text-3xl font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Belajar Terarah dengan Kurikulum, Video, dan Progres Terpantau
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
            Jelajahi katalog kursus EduMaster Digital, lakukan pendaftaran mandiri, dan pantau
            kemajuan modul pembelajaran Anda dalam satu ruang belajar yang bersih.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#katalog-kursus"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-text-on-solid)]"
            >
              Jelajahi Katalog
            </a>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'learn_portal' })}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
            >
              <KeyRound size={16} aria-hidden="true" />
              Masuk Ruang Belajar
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 border-t border-[var(--border-subtle)] pt-4 text-xs font-medium text-[var(--text-helper)] sm:grid-cols-3">
            <span className="flex items-center gap-1.5">
              <BookOpen size={15} className="text-[var(--accent-solid)]" aria-hidden="true" />
              Katalog Silabus Terstruktur
            </span>
            <span className="flex items-center gap-1.5">
              <PlayCircle size={15} className="text-[var(--accent-solid)]" aria-hidden="true" />
              Pemutar Video &amp; Materi Digital
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-[var(--accent-solid)]" aria-hidden="true" />
              Pelacakan Progres Mandiri
            </span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)]">
            <img
              src={MEDIA_PLACEHOLDERS.heroCover.url}
              alt={MEDIA_PLACEHOLDERS.heroCover.alt}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src =
                  createSvgFallbackDataUri('EduMaster Digital');
              }}
              className="h-full w-full object-cover"
            />
            <div
              className="absolute inset-x-0 bottom-0 p-4 text-xs text-white"
              style={{
                background:
                  'linear-gradient(to top, rgba(28,25,23,0.86), rgba(28,25,23,0.12))'
              }}
            >
              <span className="font-semibold">EduMaster Digital</span> — Gambar ilustrasi contoh
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section id="katalog-kursus" className="space-y-6">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)]">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <label htmlFor="catalog-search" className="sr-only">
                Cari kursus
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
                placeholder="Cari judul kursus, topik, atau pengajar..."
                className="min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] pl-10 pr-3.5 text-base text-[var(--text-primary)] sm:text-sm"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="catalog-level" className="text-xs font-medium text-[var(--text-helper)]">
                Tingkat:
              </label>
              <select
                id="catalog-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="min-h-[42px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 text-base text-[var(--text-primary)] sm:text-sm"
              >
                {levels.map((lv) => (
                  <option key={lv} value={lv}>
                    {lv}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = cat === category;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-semibold ${
                    active
                      ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-[var(--accent-text-on-solid)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:bg-[var(--bg-interactive)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* States: LOADING / ERROR / EMPTY / DATA */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="animate-pulse overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              >
                <div className="aspect-[16/10] bg-[var(--bg-interactive)]" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-1/3 rounded bg-[var(--bg-interactive)]" />
                  <div className="h-6 w-3/4 rounded bg-[var(--bg-interactive)]" />
                  <div className="h-4 w-full rounded bg-[var(--bg-interactive)]" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-3 rounded-xl border border-[var(--danger-solid)]/30 bg-[var(--danger-soft-bg)] p-5 text-sm text-[var(--danger-soft-text)] sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadCourses()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)]"
            >
              <RefreshCw size={14} aria-hidden="true" />
              Muat Ulang Katalog
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-interactive)] text-[var(--text-secondary)]">
              <BookOpen size={22} aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-editorial text-xl font-bold text-[var(--text-primary)]">
              Belum ada kursus yang cocok
            </h2>
            <p className="mt-1 text-sm text-[var(--text-helper)]">
              Ubah kata kunci pencarian atau reset filter kategori dan tingkat.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('Semua');
                setLevel('Semua');
              }}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => (
              <article
                key={course.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)]"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[var(--bg-interactive)]">
                  <img
                    src={getSafeCourseThumb(course)}
                    alt={course.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={(e) => {
                      const img = e.currentTarget as HTMLImageElement;
                      if (course.thumbnail_file_id && !img.dataset.fallbackTried) {
                        img.dataset.fallbackTried = '1';
                        img.src = driveImageFallbackUrl(course.thumbnail_file_id, 640);
                      } else {
                        img.src = createSvgFallbackDataUri(course.title);
                      }
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-[var(--bg-interactive)] px-2.5 py-0.5 font-semibold text-[var(--text-secondary)]">
                      {course.category}
                    </span>
                    <span className="text-[var(--text-helper)]">{course.level}</span>
                  </div>
                  <h2 className="mt-3 font-editorial text-lg font-bold leading-snug text-[var(--text-primary)]">
                    {course.title}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[var(--text-helper)]">
                    {course.instructor_name}
                  </p>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm text-[var(--text-secondary)]">
                    {course.summary}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-xs">
                    <span className="inline-flex items-center gap-1 tabular-nums text-[var(--text-helper)]">
                      <Clock size={14} aria-hidden="true" />
                      {formatDurationMinutes(course.duration_minutes)} • {course.module_count || 0} modul
                    </span>
                    <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                      {formatCurrencyIdr(course.price_idr)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate({ view: 'course_detail', slug: course.slug })}
                    className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
                  >
                    Lihat Silabus
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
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
        const firstFree = (res.data.modules || []).find((m) => m.is_free_preview && m.video_embed_url);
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
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <div className="h-8 w-40 animate-pulse rounded bg-[var(--bg-interactive)]" />
        <div className="h-64 animate-pulse rounded-xl bg-[var(--bg-interactive)]" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-base font-semibold text-[var(--text-primary)]">{error || 'Kursus tidak ditemukan.'}</p>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'catalog' })}
          className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent-solid)] px-4 py-2 text-sm font-semibold text-[var(--accent-text-on-solid)]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Kembali ke Katalog
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'catalog' })}
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Kembali ke Katalog Kursus
      </button>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-[var(--bg-interactive)] px-3 py-0.5 font-semibold text-[var(--text-secondary)]">
                {course.category}
              </span>
              <span className="text-[var(--text-helper)]">{course.level}</span>
              <span className="tabular-nums text-[var(--text-helper)]">
                • {formatDurationMinutes(course.duration_minutes)}
              </span>
            </div>
            <h1 className="mt-3 font-editorial text-3xl font-bold text-[var(--text-primary)]">
              {course.title}
            </h1>
            <p className="mt-2 text-sm text-[var(--text-helper)]">
              Pengajar: <span className="font-semibold text-[var(--text-primary)]">{course.instructor_name}</span>
            </p>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">{course.summary}</p>
          </div>

          {previewMod && previewMod.video_embed_url && (
            <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-solid)]">
                  Pratinjau Gratis — Modul {previewMod.module_order}
                </span>
                <span className="text-xs font-medium text-[var(--text-secondary)]">{previewMod.title}</span>
              </div>
              <div className="aspect-video w-full bg-[#1C1917]">
                <iframe
                  src={previewMod.video_embed_url}
                  title={`Pratinjau ${previewMod.title}`}
                  className="h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
              Silabus Pembelajaran ({modules.length} Modul)
            </h2>
            {modules.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--text-helper)]">Modul pembelajaran sedang disiapkan.</p>
            ) : (
              <ol className="mt-4 divide-y divide-[var(--border-subtle)]">
                {modules.map((m) => (
                  <li key={m.id} className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        <span className="mr-2 font-mono text-xs tabular-nums text-[var(--text-helper)]">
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
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[var(--bg-interactive)] px-3 py-1 text-xs font-semibold text-[var(--accent-solid)]"
                        >
                          <PlayCircle size={14} aria-hidden="true" />
                          Pratinjau
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--text-helper)]">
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
          <div className="sticky top-20 space-y-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)]">
            <div className="aspect-[16/10] overflow-hidden rounded-lg bg-[var(--bg-interactive)]">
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
              <p className="text-xs font-medium text-[var(--text-helper)]">Biaya Pendaftaran</p>
              <p className="mt-1 font-editorial text-2xl font-bold tabular-nums text-[var(--text-primary)]">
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
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-text-on-solid)]"
            >
              Daftar Kursus Ini
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'learn_portal' })}
              className="block w-full text-center text-xs font-medium text-[var(--text-helper)] underline hover:text-[var(--text-primary)]"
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
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentWhatsapp, setStudentWhatsapp] = useState('');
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
        student_whatsapp: studentWhatsapp.trim()
      },
      { includeAuth: false }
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
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Kembali ke Katalog
      </button>

      {/* Stepper */}
      <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
        {[
          { num: 1, label: '1. Data Pendaftaran' },
          { num: 2, label: '2. Unggah Bukti Bayar' },
          { num: 3, label: '3. Konfirmasi & Kode Akses' }
        ].map((s) => (
          <span
            key={s.num}
            className={`rounded-full px-3 py-1 ${
              step === s.num
                ? 'bg-[var(--accent-solid)] text-[var(--accent-text-on-solid)]'
                : step > s.num
                ? 'bg-[var(--success-soft-bg)] text-[var(--success-soft-text)]'
                : 'bg-[var(--bg-interactive)] text-[var(--text-helper)]'
            }`}
          >
            {s.label}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
          {step === 1 && (
            <form onSubmit={handleRegister} className="space-y-4">
              <h1 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                Formulir Pendaftaran Mandiri
              </h1>
              <div>
                <label htmlFor="enroll-name" className="block text-sm font-medium text-[var(--text-primary)]">
                  Nama Lengkap
                </label>
                <input
                  id="enroll-name"
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 text-base text-[var(--text-primary)] sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="enroll-email" className="block text-sm font-medium text-[var(--text-primary)]">
                  Email Aktif
                </label>
                <input
                  id="enroll-email"
                  type="email"
                  required
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 text-base text-[var(--text-primary)] sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="enroll-wa" className="block text-sm font-medium text-[var(--text-primary)]">
                  Nomor WhatsApp
                </label>
                <input
                  id="enroll-wa"
                  type="tel"
                  required
                  value={studentWhatsapp}
                  onChange={(e) => setStudentWhatsapp(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 text-base text-[var(--text-primary)] sm:text-sm"
                />
              </div>

              {errorMsg && (
                <div role="alert" className="rounded-lg bg-[var(--danger-soft-bg)] p-3 text-xs font-medium text-[var(--danger-soft-text)]">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-text-on-solid)] disabled:opacity-50"
              >
                {submitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                Lanjut ke Unggah Bukti Pembayaran
              </button>
            </form>
          )}

          {step === 2 && createdEnrollment && (
            <div className="space-y-5">
              <div>
                <h1 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                  Unggah Bukti Pembayaran
                </h1>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  ID Pendaftaran:{' '}
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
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
              <div className="flex items-center justify-between">
                <h1 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                  Pendaftaran &amp; Bukti Terkirim
                </h1>
                <StatusBadge status={createdEnrollment.payment_status} />
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                Simpan <strong>Kode Akses (Tracking Token)</strong> di bawah ini dengan aman. Kode
                ini digunakan untuk memeriksa status verifikasi pembayaran dan membuka Ruang Belajar
                setelah disetujui Admin.
              </p>
              <div className="rounded-xl border border-[var(--accent-solid)]/30 bg-[var(--bg-base)] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-helper)]">
                  Kode Akses Siswa (tracking_token)
                </p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <code className="break-all font-mono text-sm font-semibold text-[var(--text-primary)]">
                    {createdEnrollment.tracking_token}
                  </code>
                  <button
                    type="button"
                    onClick={() => void copyToken()}
                    className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
                  >
                    <Copy size={14} aria-hidden="true" />
                    Salin Kode
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'learn_portal' })}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-text-on-solid)]"
              >
                Pantau Status di Portal Siswa
              </button>
            </div>
          )}
        </div>

        <aside className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-5">
          <h2 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
            Ringkasan Kursus &amp; Pembayaran
          </h2>
          {course ? (
            <div className="space-y-3 text-sm">
              <p className="font-semibold text-[var(--text-primary)]">{course.title}</p>
              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                <span className="text-[var(--text-helper)]">Nominal</span>
                <span className="font-bold tabular-nums text-[var(--text-primary)]">
                  {formatCurrencyIdr(course.price_idr)}
                </span>
              </div>
              <div className="rounded-lg bg-[var(--bg-interactive)] p-3.5 text-xs text-[var(--text-secondary)]">
                <p className="font-semibold text-[var(--text-primary)]">Rekening Tujuan Transfer</p>
                <p className="mt-1 font-mono">{'{{REKENING_PEMBAYARAN}}'}</p>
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
const LearnPortalScreen: React.FC<{ onNavigate: (r: PublicRoute) => void }> = ({ onNavigate }) => {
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
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)] sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--bg-interactive)] text-[var(--accent-solid)]">
          <KeyRound size={20} aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-editorial text-2xl font-bold text-[var(--text-primary)]">
          Masuk Ruang Belajar &amp; Cek Status
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Masukkan kode akses (<code className="font-mono text-xs">tracking_token</code>) yang Anda
          terima saat mendaftar kursus.
        </p>

        <form onSubmit={handleLookup} className="mt-5 space-y-4">
          <div>
            <label htmlFor="tracking-token-input" className="block text-sm font-medium text-[var(--text-primary)]">
              Kode Akses Siswa
            </label>
            <input
              id="tracking-token-input"
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 font-mono text-base text-[var(--text-primary)] sm:text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-text-on-solid)] disabled:opacity-50"
          >
            {loading && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            Periksa Status &amp; Masuk
          </button>
        </form>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg bg-[var(--danger-soft-bg)] p-3.5 text-xs font-medium text-[var(--danger-soft-text)]"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)]">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-mono text-xs text-[var(--text-helper)]">{result.enrollment.id}</p>
              <h2 className="mt-1 font-editorial text-xl font-bold text-[var(--text-primary)]">
                {result.enrollment.course_title}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">{result.enrollment.student_name}</p>
            </div>
            <StatusBadge status={result.enrollment.payment_status} />
          </div>

          {result.enrollment.payment_status === 'REJECTED' && result.enrollment.admin_notes && (
            <div className="rounded-lg bg-[var(--danger-soft-bg)] p-3.5 text-xs text-[var(--danger-soft-text)]">
              <p className="font-semibold">Catatan Admin:</p>
              <p className="mt-1">{result.enrollment.admin_notes}</p>
            </div>
          )}

          {result.enrollment.payment_status === 'APPROVED' && (
            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
                <span>Progres Belajar</span>
                <span className="tabular-nums font-semibold text-[var(--text-primary)]">
                  {result.progress.completed_modules}/{result.progress.total_modules} Modul (
                  {result.progress.progress_percent}%)
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-interactive)]">
                <div
                  className="h-full bg-[var(--success-solid)]"
                  style={{ width: `${result.progress.progress_percent}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'learn_workspace', token: token.trim() })}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-text-on-solid)]"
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
  token: string;
  onNavigate: (r: PublicRoute) => void;
  onToast: (variant: ToastVariant, title: string, description?: string) => void;
}> = ({ token, onNavigate, onToast }) => {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [course, setCourse] = useState<CourseRecord | null>(null);
  const [modules, setModules] = useState<ModuleRecord[]>([]);
  const [progress, setProgress] = useState<ProgressSummary>({
    completed_modules: 0,
    total_modules: 0,
    progress_percent: 0
  });
  const [activeModId, setActiveModId] = useState<string>('');
  const [savingProgress, setSavingProgress] = useState(false);

  useEffect(() => {
    const loadWorkspace = async () => {
      setLoading(true);
      setErrorMsg('');
      const res = await callGas<{
        course: CourseRecord;
        modules: ModuleRecord[];
        progress: ProgressSummary;
      }>('learning.workspace', { tracking_token: token }, { includeAuth: false });

      if (isGasOk(res) && res.data) {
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
  }, [token]);

  const activeModule = modules.find((m) => m.id === activeModId) || modules[0] || null;

  const toggleModuleCompletion = async (mod: ModuleRecord) => {
    const nextStatus = mod.completion_status === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED';
    const nextPercent = nextStatus === 'COMPLETED' ? 100 : 50;
    setSavingProgress(true);

    const res = await callGas<{ progress: ProgressSummary }>(
      'progress.record',
      {
        tracking_token: token,
        module_id: mod.id,
        completion_status: nextStatus,
        watched_percent: nextPercent
      },
      { includeAuth: false }
    );

    setSavingProgress(false);
    if (isGasOk(res) && res.data) {
      setProgress(res.data.progress);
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

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <div className="h-10 w-64 animate-pulse rounded bg-[var(--bg-interactive)]" />
        <div className="aspect-video animate-pulse rounded-xl bg-[var(--bg-interactive)]" />
      </div>
    );
  }

  if (errorMsg || !course) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <p className="text-sm font-semibold text-[var(--danger-soft-text)]">{errorMsg}</p>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'learn_portal' })}
          className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent-solid)] px-4 py-2 text-sm font-semibold text-[var(--accent-text-on-solid)]"
        >
          Kembali ke Portal Siswa
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'learn_portal' })}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-helper)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Portal Siswa
          </button>
          <h1 className="mt-1 font-editorial text-2xl font-bold text-[var(--text-primary)]">
            {course.title}
          </h1>
        </div>
        <div className="w-full space-y-1 sm:w-64">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-[var(--text-helper)]">Progres Kursus</span>
            <span className="tabular-nums text-[var(--text-primary)]">
              {progress.completed_modules}/{progress.total_modules} • {progress.progress_percent}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-interactive)]">
            <div
              className="h-full bg-[var(--success-solid)]"
              style={{ width: `${progress.progress_percent}%` }}
            />
          </div>
        </div>
      </div>

      {!activeModule ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-helper)]">
          Belum ada modul aktif pada kursus ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div className="aspect-video overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#1C1917]">
              {activeModule.video_embed_url ? (
                <iframe
                  src={activeModule.video_embed_url}
                  title={activeModule.title}
                  className="h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#D6D3D1]">
                  Tautan video belum tersedia untuk modul ini.
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-mono text-xs text-[var(--text-helper)]">
                  Modul {activeModule.module_order} • {formatDurationMinutes(activeModule.duration_minutes)}
                </p>
                <h2 className="mt-1 font-editorial text-xl font-bold text-[var(--text-primary)]">
                  {activeModule.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{activeModule.description}</p>
              </div>
              <button
                type="button"
                disabled={savingProgress}
                onClick={() => void toggleModuleCompletion(activeModule)}
                className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
                  activeModule.completion_status === 'COMPLETED'
                    ? 'bg-[var(--success-solid)] text-[var(--success-text-on-solid)]'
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
              <div className="flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--bg-interactive)] text-[var(--accent-solid)]">
                    <FileText size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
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
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
                >
                  <ExternalLink size={14} aria-hidden="true" />
                  Buka / Unduh Materi
                </a>
              </div>
            )}
          </div>

          <aside className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-4">
            <h2 className="px-2 font-editorial text-lg font-bold text-[var(--text-primary)]">
              Daftar Modul
            </h2>
            <ul className="mt-3 space-y-1.5">
              {modules.map((m) => {
                const isActive = m.id === activeModule.id;
                const isDone = m.completion_status === 'COMPLETED';
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => setActiveModId(m.id)}
                      className={`flex min-h-[48px] w-full items-start gap-2.5 rounded-lg border-l-2 px-3 py-2.5 text-left ${
                        isActive
                          ? 'border-l-[var(--accent-solid)] bg-[var(--bg-interactive)]'
                          : 'border-l-transparent hover:bg-[var(--bg-base)]'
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
                        <p className="text-sm font-medium text-[var(--text-primary)]">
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
