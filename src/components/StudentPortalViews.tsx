// FILE: src/components/StudentPortalViews.tsx
// Student Authentication (Google Sign-In + Username/Password + Legacy Tracking Token)
// and Dedicated Student Dashboard with Bento KPIs & Course Progress Cards.

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  Link2,
  Loader2,
  LogOut,
  PlayCircle,
  Sparkles,
  TrendingUp,
  UserPlus
} from 'lucide-react';
import {
  callGas,
  clearStudentSession,
  GOOGLE_CLIENT_ID,
  isGasOk,
  saveStudentSession,
  type StoredStudentSession
} from '../lib/gasClient';
import { driveImageUrl, formatCurrencyIdr } from '../lib/driveImage';
import { MEDIA_PLACEHOLDERS } from '../lib/mediaPlaceholders';
import { StatusBadge } from './StatusBadge';
import { Reveal } from './Reveal';
import type {
  EnrollmentRecord,
  SessionInfo,
  StudentDashboardData,
  StudentProfile
} from '../types/contract';
import type { ToastVariant } from './SonnerToast';

/* ---------- Student Auth Screen (Google + Username/Password + Register) ---------- */
export const StudentAuthScreen: React.FC<{
  onAuthSuccess: (stored: StoredStudentSession) => void;
  onOpenLegacyToken: () => void;
  onToast: (v: ToastVariant, t: string, d?: string) => void;
}> = ({ onAuthSuccess, onOpenLegacyToken, onToast }) => {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !googleBtnRef.current) return;
    let cancelled = false;

    const initGoogle = () => {
      if (cancelled || !googleBtnRef.current || !window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (resp) => {
          if (!resp.credential) return;
          setGoogleLoading(true);
          setErrorMsg('');
          const res = await callGas<{ session: SessionInfo; student: StudentProfile }>(
            'student.google',
            { id_token: resp.credential },
            { includeAuth: false }
          );
          setGoogleLoading(false);
          if (isGasOk(res) && res.data) {
            saveStudentSession(res.data);
            onToast('success', `Selamat datang, ${res.data.student.full_name}!`);
            onAuthSuccess(res.data);
          } else {
            setErrorMsg(res.message || 'Gagal masuk dengan akun Google.');
          }
        }
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: 340,
        locale: 'id'
      });
    };

    if (window.google?.accounts?.id) {
      initGoogle();
    } else {
      const timer = window.setInterval(() => {
        if (window.google?.accounts?.id) {
          window.clearInterval(timer);
          initGoogle();
        }
      }, 300);
      return () => {
        cancelled = true;
        window.clearInterval(timer);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [onAuthSuccess, onToast]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    const res = await callGas<{ session: SessionInfo; student: StudentProfile }>(
      'student.login',
      { identifier: identifier.trim(), password },
      { includeAuth: false }
    );
    setLoading(false);
    if (isGasOk(res) && res.data) {
      saveStudentSession(res.data);
      onToast('success', `Selamat datang kembali, ${res.data.student.full_name}!`);
      onAuthSuccess(res.data);
    } else {
      setErrorMsg(res.message || 'Username/email atau password tidak sesuai.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    const res = await callGas<{ session: SessionInfo; student: StudentProfile }>(
      'student.register',
      {
        full_name: fullName.trim(),
        username: username.trim().toLowerCase(),
        email: email.trim().toLowerCase(),
        whatsapp: whatsapp.trim(),
        password
      },
      { includeAuth: false }
    );
    setLoading(false);
    if (isGasOk(res) && res.data) {
      saveStudentSession(res.data);
      onToast('success', 'Akun peserta berhasil dibuat', 'Kursus yang cocok dengan email Anda otomatis ditautkan.');
      onAuthSuccess(res.data);
    } else {
      setErrorMsg(res.message || 'Gagal membuat akun peserta.');
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-5 px-4 py-10 sm:px-6">
      <div className="lf-shadow rounded-2xl border-2 border-[var(--outline)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[var(--outline)] bg-[var(--accent-solid)] text-[var(--accent-text-on-solid)]">
            <GraduationCap size={20} aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-editorial text-2xl font-extrabold text-[var(--text-primary)]">
              Portal Akun Peserta
            </h1>
            <p className="text-xs text-[var(--text-helper)]">
              Masuk sekali untuk mengakses semua kursus &amp; lembar kerja Anda.
            </p>
          </div>
        </div>

        {/* Google Sign-In Section */}
        <div className="mt-6">
          {GOOGLE_CLIENT_ID ? (
            <div className="flex flex-col items-center gap-2">
              <div ref={googleBtnRef} className="flex min-h-[44px] w-full justify-center" />
              {googleLoading && (
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                  <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                  Memverifikasi akun Google...
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5 text-xs text-[var(--text-secondary)]">
              <p className="font-bold text-[var(--text-primary)]">Login Cepat dengan Akun Google</p>
              <p className="mt-1">
                Siap diaktifkan: isi <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> di Cloudflare Pages dan{' '}
                <code className="font-mono">GOOGLE_CLIENT_ID</code> di Script Properties Apps Script. Sementara ini Anda bisa langsung masuk dengan Username &amp; Password di bawah.
              </p>
            </div>
          )}
        </div>

        <div className="my-5 flex items-center gap-3 text-xs font-semibold text-[var(--text-helper)]">
          <span className="h-px flex-1 bg-[var(--border-subtle)]" />
          <span>atau gunakan username &amp; password</span>
          <span className="h-px flex-1 bg-[var(--border-subtle)]" />
        </div>

        {/* Animated Segmented Tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-1">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setErrorMsg('');
            }}
            className={`min-h-[40px] rounded-lg text-xs font-bold transition-all ${
              tab === 'login'
                ? 'bg-[var(--secondary-solid)] text-[var(--secondary-text-on-solid)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Masuk Akun
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setErrorMsg('');
            }}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-all ${
              tab === 'register'
                ? 'bg-[var(--secondary-solid)] text-[var(--secondary-text-on-solid)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <UserPlus size={14} aria-hidden="true" />
            Daftar Baru
          </button>
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label htmlFor="std-ident" className="block text-xs font-bold text-[var(--text-primary)]">
                Username atau Email
              </label>
              <input
                id="std-ident"
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="mis. peserta.radar atau nama@email.com"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 text-base text-[var(--text-primary)] sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="std-pass" className="block text-xs font-bold text-[var(--text-primary)]">
                Password
              </label>
              <input
                id="std-pass"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password Anda"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 text-base text-[var(--text-primary)] sm:text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-micro lf-shadow-sm lf-press inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-bold text-[var(--accent-text-on-solid)] disabled:opacity-50"
            >
              {loading && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              Masuk ke Dashboard Peserta
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-bold text-[var(--text-primary)]">
                Nama Lengkap
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama Anda"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 text-base sm:text-sm"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-user" className="block text-xs font-bold text-[var(--text-primary)]">
                  Username
                </label>
                <input
                  id="reg-user"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="hurufkecil.angka"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 font-mono text-base sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="reg-wa" className="block text-xs font-bold text-[var(--text-primary)]">
                  WhatsApp (Opsional)
                </label>
                <input
                  id="reg-wa"
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 text-base sm:text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="reg-email" className="block text-xs font-bold text-[var(--text-primary)]">
                Email (otomatis menautkan pendaftaran lama dengan email sama)
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 text-base sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="reg-pass" className="block text-xs font-bold text-[var(--text-primary)]">
                Password (minimal 8 karakter)
              </label>
              <input
                id="reg-pass"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 text-base sm:text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-micro lf-shadow-sm lf-press inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-bold text-[var(--accent-text-on-solid)] disabled:opacity-50"
            >
              {loading && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              Buat Akun &amp; Masuk
            </button>
          </form>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl bg-[var(--danger-soft-bg)] p-3.5 text-xs font-semibold text-[var(--danger-soft-text)]"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-5 border-t border-[var(--border-subtle)] pt-4 text-center">
          <button
            type="button"
            onClick={onOpenLegacyToken}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--script-accent)] hover:underline"
          >
            <KeyRound size={14} aria-hidden="true" />
            Masuk cepat pakai Kode Akses (tracking_token) tanpa akun
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------- Dedicated Student Dashboard Screen ---------- */
export const StudentDashboardScreen: React.FC<{
  onOpenWorkspace: (enrollmentId: string) => void;
  onExploreCatalog: () => void;
  onLogout: () => void;
  onToast: (v: ToastVariant, t: string, d?: string) => void;
}> = ({ onOpenWorkspace, onExploreCatalog, onLogout, onToast }) => {
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [claimInput, setClaimInput] = useState('');
  const [claiming, setClaiming] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    setErrorMsg('');
    const res = await callGas<StudentDashboardData>(
      'student.dashboard',
      {},
      { authRole: 'student' }
    );
    setLoading(false);
    if (isGasOk(res) && res.data) {
      setData(res.data);
    } else {
      if (res.meta?.sessionExpired) {
        clearStudentSession();
        onLogout();
        return;
      }
      setErrorMsg(res.message || 'Gagal memuat dashboard peserta.');
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  const handleClaimToken = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = claimInput.trim();
    if (!clean) return;
    setClaiming(true);
    const res = await callGas('student.claimToken', { tracking_token: clean }, { authRole: 'student' });
    setClaiming(false);
    if (isGasOk(res)) {
      setClaimInput('');
      onToast('success', 'Kursus berhasil ditautkan ke akun Anda');
      await loadDashboard();
    } else {
      onToast('error', 'Gagal menautkan kode akses', res.message);
    }
  };

  const getEnrollThumb = (enr: EnrollmentRecord) => {
    if (enr.course_thumbnail_file_id) return driveImageUrl(enr.course_thumbnail_file_id, 480);
    if (enr.course_thumbnail_file_url && enr.course_thumbnail_file_url.startsWith('https://')) {
      return enr.course_thumbnail_file_url;
    }
    return MEDIA_PLACEHOLDERS.courseCover.url;
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <div className="h-24 animate-pulse rounded-2xl bg-[var(--bg-interactive)]" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-[var(--bg-interactive)]" />
          ))}
        </div>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <p className="text-sm font-bold text-[var(--danger-soft-text)]">{errorMsg}</p>
        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="btn-micro lf-shadow-sm mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-4 py-2 text-sm font-bold text-[var(--accent-text-on-solid)]"
        >
          Muat Ulang Dashboard
        </button>
      </div>
    );
  }

  const { student, kpi, enrollments } = data;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header Welcome Banner */}
      <Reveal>
        <div className="lf-shadow flex flex-col gap-4 rounded-2xl border-2 border-[var(--outline)] bg-[var(--bg-surface)] p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {student.avatar_url ? (
              <img
                src={student.avatar_url}
                alt={student.full_name}
                className="h-14 w-14 rounded-full border-2 border-[var(--outline)] object-cover"
              />
            ) : (
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[var(--outline)] bg-[var(--accent-solid)] font-editorial text-xl font-extrabold text-[var(--accent-text-on-solid)]">
                {student.full_name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--script-accent)]">
                Dashboard Peserta • @{student.username}
              </p>
              <h1 className="mt-0.5 font-editorial text-2xl font-extrabold text-[var(--text-primary)]">
                Halo, {student.full_name}
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">{student.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onExploreCatalog}
              className="btn-micro inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--bg-base)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
            >
              <Sparkles size={14} aria-hidden="true" />
              Jelajahi Program Lain
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="btn-micro inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--danger-soft-bg)] hover:text-[var(--danger-soft-text)]"
            >
              <LogOut size={14} aria-hidden="true" />
              Keluar
            </button>
          </div>
        </div>
      </Reveal>

      {/* 4 Bento KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Total Program',
            value: String(kpi.total_enrollments),
            sub: 'Terdaftar di akun Anda',
            icon: <BookOpen size={18} />
          },
          {
            label: 'Program Aktif',
            value: String(kpi.active_courses),
            sub: 'Siap dipelajari sekarang',
            icon: <CheckCircle2 size={18} />
          },
          {
            label: 'Modul Selesai',
            value: `${kpi.completed_modules}/${kpi.total_modules}`,
            sub: 'Tersinkron ke Sheets',
            icon: <GraduationCap size={18} />
          },
          {
            label: 'Rata-rata Progres',
            value: `${kpi.avg_progress_percent}%`,
            sub: 'Akumulasi program aktif',
            icon: <TrendingUp size={18} />
          }
        ].map((card, idx) => (
          <Reveal key={card.label} delay={((idx % 4) + 1) as 1 | 2 | 3 | 4}>
            <div className="card-interactive rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center justify-between text-[var(--script-accent)]">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-helper)]">
                  {card.label}
                </span>
                <span aria-hidden="true">{card.icon}</span>
              </div>
              <p className="mt-2 font-editorial text-3xl font-extrabold tabular-nums text-[var(--text-primary)]">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{card.sub}</p>
            </div>
          </Reveal>
        ))}
      </div>

      {/* Course List */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-xl font-extrabold text-[var(--text-primary)]">
            Program Belajar Saya
          </h2>
          <span className="font-mono text-xs text-[var(--text-helper)]">
            {enrollments.length} program terdaftar
          </span>
        </div>

        {enrollments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
            <p className="font-editorial text-lg font-bold text-[var(--text-primary)]">
              Belum ada program di dashboard Anda
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Jelajahi katalog kursus &amp; WebBook interaktif kami, atau tautkan kode akses lama di bawah.
            </p>
            <button
              type="button"
              onClick={onExploreCatalog}
              className="btn-micro lf-shadow-sm mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-5 py-2 text-sm font-bold text-[var(--accent-text-on-solid)]"
            >
              Lihat Katalog Program
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {enrollments.map((enr) => {
              const pct = enr.progress?.progress_percent || 0;
              const isApproved = enr.payment_status === 'APPROVED';
              return (
                <div
                  key={enr.id}
                  className="card-interactive flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                >
                  <div className="flex gap-4 p-5">
                    <img
                      src={getEnrollThumb(enr)}
                      alt={enr.course_title || 'Kursus'}
                      className="h-20 w-24 shrink-0 rounded-xl border border-[var(--border-subtle)] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold uppercase text-[var(--script-accent)]">
                          {enr.course_category || 'Program'}
                        </span>
                        <StatusBadge status={enr.payment_status} />
                      </div>
                      <h3 className="mt-1 line-clamp-2 font-editorial text-lg font-extrabold text-[var(--text-primary)]">
                        {enr.course_title}
                      </h3>
                      <p className="mt-1 text-xs tabular-nums text-[var(--text-helper)]">
                        {formatCurrencyIdr(enr.amount_idr)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-base)]/60 px-5 py-4">
                    {isApproved ? (
                      <>
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-[var(--text-secondary)]">Progres Belajar</span>
                          <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
                            {enr.progress?.completed_modules || 0}/{enr.progress?.total_modules || 0} Modul ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-[var(--bg-interactive)]">
                          <div
                            className="progress-bar-animated h-full rounded-full bg-[var(--secondary-solid)]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenWorkspace(enr.id)}
                          className="btn-micro lf-shadow-sm lf-press inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-4 py-2 text-sm font-bold text-[var(--accent-text-on-solid)]"
                        >
                          <PlayCircle size={17} aria-hidden="true" />
                          {pct > 0 ? 'Lanjutkan Belajar' : 'Mulai Belajar Sekarang'}
                        </button>
                      </>
                    ) : (
                      <p className="text-xs text-[var(--text-secondary)]">
                        {enr.payment_status === 'WAITING_VERIFICATION'
                          ? 'Bukti pembayaran Anda sedang diverifikasi admin. Akses otomatis terbuka begitu disetujui.'
                          : enr.admin_notes || 'Selesaikan pembayaran agar akses ruang belajar aktif.'}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Claim Existing Tracking Token */}
      <Reveal>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <form onSubmit={handleClaimToken} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="claim-token-input" className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                <Link2 size={14} aria-hidden="true" />
                Punya Kode Akses (<code className="font-mono">tracking_token</code>) dari pendaftaran sebelumnya?
              </label>
              <input
                id="claim-token-input"
                type="text"
                value={claimInput}
                onChange={(e) => setClaimInput(e.target.value)}
                placeholder="Tempel tracking_token untuk menautkan ke dashboard ini"
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 font-mono text-xs text-[var(--text-primary)]"
              />
            </div>
            <button
              type="submit"
              disabled={claiming || !claimInput.trim()}
              className="btn-micro inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--secondary-solid)] px-4 py-2 text-xs font-bold text-[var(--secondary-text-on-solid)] disabled:opacity-50"
            >
              {claiming && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
              Tautkan ke Akun
            </button>
          </form>
        </div>
      </Reveal>
    </div>
  );
};
