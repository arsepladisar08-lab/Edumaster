// FILE: src/components/AdminViews.tsx
// Covers Screens S06 (Admin Login), S07 (Admin Dashboard + Live Bento KPIs),
// S08 (Curriculum Manager + Drawers + Step-Up PIN), and S09 (Payment Verification + CSV Export)
import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Plus,
  Pencil,
  Trash2,
  BookOpen,
  Users,
  Clock,
  CheckCircle2,
  ExternalLink,
  Download,
  RefreshCw,
  Search,
  Layers,
  ShieldAlert,
  Loader2,
  AlertCircle,
  KeyRound
  ,Tag
  ,Copy
} from 'lucide-react';
import { callGas, isGasOk, saveSession } from '../lib/gasClient';
import { formatCurrencyIdr, formatDurationMinutes } from '../lib/driveImage';
import { SlideOverDrawer } from './SlideOverDrawer';
import { StepUpPinModal } from './StepUpPinModal';
import { ImageUploader } from './ImageUploader';
import { StatusBadge } from './StatusBadge';
import type {
  ActionName,
  CourseRecord,
  CourseStatus,
  EnrollmentRecord,
  ModuleRecord,
  ModuleContentType,
  ModuleStatus,
  CouponRecord,
  AffiliateRecord,
  SessionInfo
} from '../types/contract';
import type { ToastVariant } from './SonnerToast';


/* ---------- Inlined AdminGrowthTab ---------- */
// Admin Growth Suite: Coupon Manager (coupons.list/create/delete) & Affiliate Manager (affiliates.list/create)






interface AdminGrowthTabProps {
  onRequestDeleteCoupon: (coupon: CouponRecord, onDone: () => void) => void;
  onToast: (v: ToastVariant, t: string, d?: string) => void;
}

const AdminGrowthTab: React.FC<AdminGrowthTabProps> = ({
  onRequestDeleteCoupon,
  onToast
}) => {
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [affiliates, setAffiliates] = useState<AffiliateRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Coupon form
  const [cpnCode, setCpnCode] = useState('');
  const [cpnType, setCpnType] = useState<'PERCENT' | 'FIXED'>('PERCENT');
  const [cpnVal, setCpnVal] = useState('20');
  const [cpnMax, setCpnMax] = useState('100');
  const [savingCpn, setSavingCpn] = useState(false);

  // Affiliate form
  const [affCode, setAffCode] = useState('');
  const [affName, setAffName] = useState('');
  const [affEmail, setAffEmail] = useState('');
  const [affWa, setAffWa] = useState('');
  const [affPct, setAffPct] = useState('15');
  const [savingAff, setSavingAff] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    const [cRes, aRes] = await Promise.all([
      callGas<{ items: CouponRecord[] }>('coupons.list', {}),
      callGas<{ items: AffiliateRecord[] }>('affiliates.list', {})
    ]);
    if (isGasOk(cRes) && cRes.data) setCoupons(cRes.data.items || []);
    if (isGasOk(aRes) && aRes.data) setAffiliates(aRes.data.items || []);
    setLoading(false);
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCpn(true);
    const res = await callGas('coupons.create', {
      code: cpnCode.trim().toUpperCase(),
      discount_type: cpnType,
      discount_value: Number(cpnVal) || 0,
      max_uses: Number(cpnMax) || 0
    });
    setSavingCpn(false);
    if (isGasOk(res)) {
      setCpnCode('');
      onToast('success', 'Kupon diskon berhasil dibuat');
      await loadAll();
    } else {
      onToast('error', 'Gagal membuat kupon', res.message);
    }
  };

  const handleCreateAffiliate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAff(true);
    const res = await callGas('affiliates.create', {
      code: affCode.trim().toUpperCase(),
      name: affName.trim(),
      email: affEmail.trim().toLowerCase(),
      whatsapp: affWa.trim(),
      commission_pct: Number(affPct) || 10
    });
    setSavingAff(false);
    if (isGasOk(res)) {
      setAffCode('');
      setAffName('');
      setAffEmail('');
      setAffWa('');
      onToast('success', 'Afiliator berhasil ditambahkan');
      await loadAll();
    } else {
      onToast('error', 'Gagal menambah afiliator', res.message);
    }
  };

  const copyRefLink = async (code: string) => {
    const link = `${window.location.origin}/?ref=${encodeURIComponent(code)}`;
    try {
      await navigator.clipboard.writeText(link);
      onToast('success', 'Link afiliasi disalin', link);
    } catch {
      onToast('info', 'Link afiliasi', link);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-2xl font-extrabold text-[var(--text-primary)]">
          Growth Suite: Kupon &amp; Afiliasi
        </h1>
        <p className="text-xs text-[var(--text-helper)]">
          Kelola kode kupon diskon dan mitra afiliasi (`?ref=KODE`) terintegrasi langsung dengan Google Sheets.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* COUPONS SECTION */}
        <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-2">
            <Tag size={18} className="text-[var(--script-accent)]" aria-hidden="true" />
            <h2 className="font-editorial text-lg font-extrabold text-[var(--text-primary)]">
              Kode Kupon Diskon ({coupons.length})
            </h2>
          </div>

          <form onSubmit={handleCreateCoupon} className="grid grid-cols-1 gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5 sm:grid-cols-4">
            <input
              required
              value={cpnCode}
              onChange={(e) => setCpnCode(e.target.value.toUpperCase())}
              placeholder="KODE (mis. PROMO20)"
              className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono text-xs uppercase sm:col-span-2"
            />
            <select
              value={cpnType}
              onChange={(e) => setCpnType(e.target.value as 'PERCENT' | 'FIXED')}
              className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs font-semibold"
            >
              <option value="PERCENT">Persen (%)</option>
              <option value="FIXED">Nominal (Rp)</option>
            </select>
            <input
              type="number"
              required
              min={1}
              value={cpnVal}
              onChange={(e) => setCpnVal(e.target.value)}
              placeholder="Nilai"
              className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs tabular-nums"
            />
            <input
              type="number"
              min={0}
              value={cpnMax}
              onChange={(e) => setCpnMax(e.target.value)}
              placeholder="Kuota (0=bebas)"
              className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs tabular-nums sm:col-span-2"
            />
            <button
              type="submit"
              disabled={savingCpn}
              className="btn-micro lf-shadow-sm inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-3 text-xs font-bold text-[var(--accent-text-on-solid)] sm:col-span-2"
            >
              {savingCpn ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              Buat Kupon
            </button>
          </form>

          {loading ? (
            <p className="text-xs text-[var(--text-helper)]">Memuat kupon...</p>
          ) : coupons.length === 0 ? (
            <p className="text-xs text-[var(--text-helper)]">Belum ada kode kupon aktif.</p>
          ) : (
            <div className="space-y-2">
              {coupons.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 py-2.5"
                >
                  <div>
                    <p className="font-mono text-sm font-extrabold text-[var(--text-primary)]">{c.code}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Diskon{' '}
                      <strong>
                        {c.discount_type === 'PERCENT'
                          ? `${c.discount_value}%`
                          : formatCurrencyIdr(c.discount_value)}
                      </strong>{' '}
                      • Terpakai{' '}
                      <span className="tabular-nums font-semibold">
                        {c.used_count}/{c.max_uses || '∞'}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRequestDeleteCoupon(c, () => void loadAll())}
                    aria-label={`Hapus kupon ${c.code}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--danger-soft-text)] hover:bg-[var(--danger-soft-bg)]"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* AFFILIATES SECTION */}
        <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-[var(--script-accent)]" aria-hidden="true" />
            <h2 className="font-editorial text-lg font-extrabold text-[var(--text-primary)]">
              Mitra Afiliasi ({affiliates.length})
            </h2>
          </div>

          <form onSubmit={handleCreateAffiliate} className="grid grid-cols-1 gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5 sm:grid-cols-2">
            <input
              required
              value={affCode}
              onChange={(e) => setAffCode(e.target.value.toUpperCase())}
              placeholder="Kode Ref (mis. MITRA10)"
              className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono text-xs uppercase"
            />
            <input
              required
              value={affName}
              onChange={(e) => setAffName(e.target.value)}
              placeholder="Nama Afiliator"
              className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
            />
            <input
              type="email"
              required
              value={affEmail}
              onChange={(e) => setAffEmail(e.target.value)}
              placeholder="Email Afiliator"
              className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
            />
            <div className="flex gap-2">
              <input
                type="number"
                required
                min={1}
                max={80}
                value={affPct}
                onChange={(e) => setAffPct(e.target.value)}
                placeholder="Komisi %"
                className="min-h-[40px] w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs tabular-nums"
              />
              <button
                type="submit"
                disabled={savingAff}
                className="btn-micro lf-shadow-sm inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-3 text-xs font-bold text-[var(--accent-text-on-solid)]"
              >
                {savingAff ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                Tambah Mitra
              </button>
            </div>
          </form>

          {loading ? (
            <p className="text-xs text-[var(--text-helper)]">Memuat afiliator...</p>
          ) : affiliates.length === 0 ? (
            <p className="text-xs text-[var(--text-helper)]">Belum ada mitra afiliasi.</p>
          ) : (
            <div className="space-y-2">
              {affiliates.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                      {a.name}{' '}
                      <span className="ml-1 rounded bg-[var(--bg-interactive)] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--script-accent)]">
                        ?ref={a.code}
                      </span>
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Komisi <strong>{a.commission_pct}%</strong> • Penjualan Lunas:{' '}
                      <strong className="tabular-nums">{a.approved_sales || 0}</strong> • Total Komisi:{' '}
                      <strong className="tabular-nums">
                        {formatCurrencyIdr(a.total_commission_idr || 0)}
                      </strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyRefLink(a.code)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--outline)] bg-[var(--bg-surface)] px-2.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
                  >
                    <Copy size={13} aria-hidden="true" />
                    Salin Link
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export type AdminTab = 'dashboard' | 'courses' | 'enrollments' | 'growth';

/* ---------- S06: Login Admin (/admin/login) — Gate U-11 (No Google Sign-In) ---------- */
export const AdminLoginScreen: React.FC<{
  onLoginSuccess: (session: SessionInfo) => void;
  onBackToCatalog: () => void;
}> = ({ onLoginSuccess, onBackToCatalog }) => {
  const [passphrase, setPassphrase] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passphrase.length < 12) {
      setErrorMsg('Passphrase admin wajib minimal 12 karakter.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');

    const res = await callGas<SessionInfo>(
      'auth.login',
      { passphrase },
      { includeAuth: false, retryable: false }
    );

    setSubmitting(false);
    if (isGasOk(res) && res.data?.token) {
      saveSession(res.data);
      onLoginSuccess(res.data);
    } else {
      const retryNote = res.meta?.retryAfterSeconds
        ? ` Akun dikunci sementara (${res.meta.retryAfterSeconds} detik).`
        : '';
      setErrorMsg((res.message || 'Gagal masuk.') + retryNote);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-10">
      <button
        type="button"
        onClick={onBackToCatalog}
        className="mb-4 self-start text-xs font-medium text-[var(--text-helper)] hover:text-[var(--text-primary)]"
      >
        &larr; Kembali ke Katalog Publik
      </button>
      <div className="lf-shadow rounded-2xl border-2 border-[var(--outline)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--outline)] bg-[var(--accent-solid)] text-sm font-extrabold text-[var(--accent-text-on-solid)]">E</span>
          <span className="font-editorial text-lg font-extrabold text-[var(--text-primary)]">EduMaster Digital</span>
        </div>
        <h1 className="mt-1.5 font-editorial text-2xl font-bold text-[var(--text-primary)]">
          Login Panel Admin
        </h1>
        <p className="mt-1 text-sm text-[var(--text-helper)]">
          Kelola kurikulum kursus, modul video, dan verifikasi pembayaran siswa.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="admin-passphrase" className="block text-sm font-medium text-[var(--text-primary)]">
              Passphrase Admin (min. 12 karakter)
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-passphrase"
                type={showPass ? 'text' : 'password'}
                required
                minLength={12}
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] pl-3.5 pr-12 text-base text-[var(--text-primary)] sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Sembunyikan passphrase' : 'Tampilkan passphrase'}
                className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-helper)] hover:bg-[var(--bg-interactive)]"
              >
                {showPass ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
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

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg lf-shadow-sm lf-press border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-bold text-[var(--accent-text-on-solid)] disabled:opacity-50"
          >
            {submitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            Masuk Panel Admin
          </button>
        </form>
      </div>
    </div>
  );
};

/* ---------- S07, S08, S09: Admin Workspace Views ---------- */
interface AdminViewsProps {
  activeTab: AdminTab;
  onChangeTab: (tab: AdminTab) => void;
  onToast: (variant: ToastVariant, title: string, description?: string) => void;
}

export const AdminViews: React.FC<AdminViewsProps> = ({ activeTab, onChangeTab, onToast }) => {
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [diagnostics, setDiagnostics] = useState<Record<string, unknown> | null>(null);

  // Course & Module Drawers (S08)
  const [courseDrawerOpen, setCourseDrawerOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseRecord | null>(null);
  const [moduleDrawerCourse, setModuleDrawerCourse] = useState<CourseRecord | null>(null);
  const [courseModules, setCourseModules] = useState<ModuleRecord[]>([]);
  const [loadingModules, setLoadingModules] = useState(false);

  // Verification Drawer (S09)
  const [verifyingEnrollment, setVerifyingEnrollment] = useState<EnrollmentRecord | null>(null);
  const [adminNotes, setAdminNotes] = useState('');

  // Credentials Drawer (auth.setCredentials)
  const [credDrawerOpen, setCredDrawerOpen] = useState(false);
  const [newPassphrase, setNewPassphrase] = useState('');
  const [newPin, setNewPin] = useState('');

  // Step-Up PIN Modal State
  const [stepUpState, setStepUpState] = useState<{
    open: boolean;
    targetAction: ActionName;
    actionLabel: string;
    warningText: string;
    onConfirmed: (token: string) => Promise<void>;
  }>({
    open: false,
    targetAction: 'courses.delete',
    actionLabel: '',
    warningText: '',
    onConfirmed: async () => {}
  });

  // Filters
  const [courseSearch, setCourseSearch] = useState('');
  const [courseStatusFilter, setCourseStatusFilter] = useState('Semua');
  const [enrollSearch, setEnrollSearch] = useState('');
  const [enrollStatusFilter, setEnrollStatusFilter] = useState('Semua');

  const refreshAll = async () => {
    setLoading(true);
    const [cRes, eRes, dRes] = await Promise.all([
      callGas<{ items: CourseRecord[] }>('courses.list', { includeDraft: true }),
      callGas<{ items: EnrollmentRecord[] }>('enrollments.list', {}),
      callGas<Record<string, unknown>>('admin.diagnostics', {})
    ]);
    if (isGasOk(cRes) && cRes.data) setCourses(cRes.data.items || []);
    if (isGasOk(eRes) && eRes.data) setEnrollments(eRes.data.items || []);
    if (isGasOk(dRes) && dRes.data) setDiagnostics(dRes.data);
    setLoading(false);
  };

  useEffect(() => {
    void refreshAll();
  }, []);

  const loadModulesForCourse = async (course: CourseRecord) => {
    setModuleDrawerCourse(course);
    setLoadingModules(true);
    const res = await callGas<{ items: ModuleRecord[] }>('modules.list', { course_id: course.id });
    if (isGasOk(res) && res.data) {
      setCourseModules(res.data.items || []);
    } else {
      onToast('error', 'Gagal memuat modul', res.message);
    }
    setLoadingModules(false);
  };

  // Live-computed Bento KPIs (Gate U-03: Zero fabricated numbers)
  const publishedCoursesCount = courses.filter((c) => c.status === 'PUBLISHED').length;
  const waitingCount = enrollments.filter((e) => e.payment_status === 'WAITING_VERIFICATION').length;
  const approvedEnrollments = enrollments.filter((e) => e.payment_status === 'APPROVED');
  const avgCompletion =
    approvedEnrollments.length > 0
      ? Math.round(
          approvedEnrollments.reduce((acc, e) => acc + (e.progress?.progress_percent || 0), 0) /
            approvedEnrollments.length
        )
      : 0;

  const exportEnrollmentsCsv = () => {
    const headers = [
      'id',
      'course_title',
      'student_name',
      'student_email',
      'student_whatsapp',
      'amount_idr',
      'payment_status',
      'progress_percent',
      'created_at'
    ];
    const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = enrollments.map((e) =>
      [
        e.id,
        e.course_title || '',
        e.student_name,
        e.student_email || '',
        e.student_whatsapp || '',
        e.amount_idr,
        e.payment_status,
        e.progress?.progress_percent ?? 0,
        e.created_at
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `edumaster-enrollments-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onToast('success', 'Ekspor CSV berhasil', `${enrollments.length} baris pendaftaran diunduh.`);
  };

  const triggerStepUp = (
    targetAction: ActionName,
    actionLabel: string,
    warningText: string,
    onConfirmed: (token: string) => Promise<void>
  ) => {
    setStepUpState({ open: true, targetAction, actionLabel, warningText, onConfirmed });
  };

  /* ---------- S07: Dashboard Operasional ---------- */
  if (activeTab === 'dashboard') {
    const recentPending = enrollments
      .filter((e) => e.payment_status === 'WAITING_VERIFICATION')
      .slice(0, 5);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
              Dashboard Operasional
            </h1>
            <p className="text-xs text-[var(--text-helper)]">
              Metrik dihitung langsung dari Google Sheets secara real-time.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshAll()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
            >
              <RefreshCw size={14} aria-hidden="true" />
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingCourse(null);
                setCourseDrawerOpen(true);
                onChangeTab('courses');
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg lf-shadow-sm lf-press border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-4 py-2 text-xs font-bold text-[var(--accent-text-on-solid)]"
            >
              <Plus size={15} aria-hidden="true" />
              Tambah Kursus
            </button>
          </div>
        </div>

        {/* 4 Bento KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: 'Kursus Aktif',
              value: loading ? '...' : String(publishedCoursesCount),
              sub: `${publishedCoursesCount} diterbitkan dari ${courses.length} total`,
              icon: <BookOpen size={18} />
            },
            {
              label: 'Menunggu Verifikasi',
              value: loading ? '...' : String(waitingCount),
              sub: 'Antrean bukti transfer perlu ditinjau',
              icon: <Clock size={18} />
            },
            {
              label: 'Siswa Aktif (Approved)',
              value: loading ? '...' : String(approvedEnrollments.length),
              sub: `Dari ${enrollments.length} total pendaftaran`,
              icon: <Users size={18} />
            },
            {
              label: 'Rata-rata Penyelesaian',
              value: loading ? '...' : `${avgCompletion}%`,
              sub: 'Progres modul siswa aktif',
              icon: <CheckCircle2 size={18} />
            }
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-helper)]">{kpi.label}</span>
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-interactive)] text-[var(--script-accent)]"
                  aria-hidden="true"
                >
                  {kpi.icon}
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-[var(--text-helper)]">{kpi.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
                Antrean Verifikasi Terbaru
              </h2>
              <button
                type="button"
                onClick={() => onChangeTab('enrollments')}
                className="text-xs font-semibold text-[var(--script-accent)] hover:underline"
              >
                Lihat Semua
              </button>
            </div>
            {recentPending.length === 0 ? (
              <p className="mt-6 text-center text-sm text-[var(--text-helper)]">
                Tidak ada bukti pembayaran yang menunggu verifikasi saat ini.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[var(--border-subtle)]">
                {recentPending.map((enr) => (
                  <li key={enr.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {enr.student_name}
                      </p>
                      <p className="truncate text-xs text-[var(--text-helper)]">
                        {enr.course_title} • <span className="tabular-nums">{formatCurrencyIdr(enr.amount_idr)}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyingEnrollment(enr);
                        setAdminNotes(enr.admin_notes || '');
                        onChangeTab('enrollments');
                      }}
                      className="min-h-[38px] shrink-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
                    >
                      Tinjau
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
            <h2 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
              Diagnostik &amp; Keamanan
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Status skema:{' '}
              <span className="font-mono font-semibold text-[var(--text-primary)]">
                {diagnostics ? (diagnostics.ok ? 'HEALTHY' : 'PERLU PERIKSA') : 'Memuat...'}
              </span>
            </p>
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCredDrawerOpen(true)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
              >
                <KeyRound size={15} aria-hidden="true" />
                Ubah Passphrase / PIN Admin
              </button>
              <button
                type="button"
                onClick={() =>
                  triggerStepUp(
                    'admin.purgeSeed',
                    'Bersihkan Data Seed Contoh',
                    'Seluruh baris berawalan SEED- di 4 Sheet akan diarsipkan secara lunak.',
                    async (stepUpToken) => {
                      const res = await callGas('admin.purgeSeed', { stepUpToken });
                      setStepUpState((prev) => ({ ...prev, open: false }));
                      if (isGasOk(res)) {
                        onToast('success', 'Data seed dibersihkan');
                        await refreshAll();
                      } else {
                        onToast('error', 'Gagal membersihkan seed', res.message);
                      }
                    }
                  )
                }
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--danger-solid)]/30 bg-[var(--danger-soft-bg)] px-4 py-2 text-xs font-semibold text-[var(--danger-soft-text)]"
              >
                <ShieldAlert size={15} aria-hidden="true" />
                Bersihkan Data Seed (Step-Up PIN)
              </button>
            </div>
          </div>
        </div>

        {/* Credentials Update Drawer */}
        <SlideOverDrawer
          open={credDrawerOpen}
          title="Perbarui Kredensial Admin"
          subtitle="Memerlukan verifikasi Step-Up PIN 6 digit sebelum menyimpan."
          onClose={() => setCredDrawerOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              triggerStepUp(
                'auth.setCredentials',
                'Simpan Kredensial Baru',
                'Passphrase atau PIN Admin akan diperbarui di ScriptProperties.',
                async (stepUpToken) => {
                  const res = await callGas('auth.setCredentials', {
                    newPassphrase: newPassphrase || undefined,
                    newPin: newPin || undefined,
                    stepUpToken
                  });
                  setStepUpState((prev) => ({ ...prev, open: false }));
                  if (isGasOk(res)) {
                    setCredDrawerOpen(false);
                    setNewPassphrase('');
                    setNewPin('');
                    onToast('success', 'Kredensial diperbarui');
                  } else {
                    onToast('error', 'Gagal memperbarui kredensial', res.message);
                  }
                }
              );
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="new-pass" className="block text-sm font-medium text-[var(--text-primary)]">
                Passphrase Baru (opsional, min. 12 karakter)
              </label>
              <input
                id="new-pass"
                type="password"
                value={newPassphrase}
                onChange={(e) => setNewPassphrase(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 text-base sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="new-pin" className="block text-sm font-medium text-[var(--text-primary)]">
                PIN 6 Digit Baru (opsional)
              </label>
              <input
                id="new-pin"
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 font-mono text-base sm:text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg lf-shadow-sm lf-press border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-4 py-2 text-sm font-bold text-[var(--accent-text-on-solid)]"
            >
              Lanjut Verifikasi PIN
            </button>
          </form>
        </SlideOverDrawer>

        <StepUpPinModal
          open={stepUpState.open}
          targetAction={stepUpState.targetAction}
          actionLabel={stepUpState.actionLabel}
          warningText={stepUpState.warningText}
          onCancel={() => setStepUpState((prev) => ({ ...prev, open: false }))}
          onVerified={stepUpState.onConfirmed}
        />
      </div>
    );
  }

  /* ---------- S08: Manajemen Kurikulum (/admin/courses) ---------- */
  if (activeTab === 'courses') {
    const filteredCourses = courses.filter((c) => {
      if (courseStatusFilter !== 'Semua' && c.status !== courseStatusFilter) return false;
      if (courseSearch.trim()) {
        const q = courseSearch.trim().toLowerCase();
        if (!`${c.title} ${c.category} ${c.id}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
            Manajemen Kurikulum
          </h1>
          <button
            type="button"
            onClick={() => {
              setEditingCourse(null);
              setCourseDrawerOpen(true);
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg lf-shadow-sm lf-press border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-4 py-2 text-sm font-bold text-[var(--accent-text-on-solid)]"
          >
            <Plus size={16} aria-hidden="true" />
            Tambah Kursus
          </button>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)]">
          {/* Toolbar */}
          <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <label htmlFor="admin-course-search" className="sr-only">
                Cari kursus
              </label>
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-helper)]"
                aria-hidden="true"
              />
              <input
                id="admin-course-search"
                type="search"
                value={courseSearch}
                onChange={(e) => setCourseSearch(e.target.value)}
                placeholder="Cari kursus..."
                className="min-h-[40px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] pl-9 pr-3 text-base sm:text-sm"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {['Semua', 'PUBLISHED', 'DRAFT'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setCourseStatusFilter(st)}
                  className={`min-h-[36px] rounded-full border px-3 py-1 text-xs font-semibold ${
                    courseStatusFilter === st
                      ? 'border-[var(--outline)] bg-[var(--secondary-solid)] text-[var(--secondary-text-on-solid)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Desktop Table (>=768px) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-base)] text-xs font-semibold text-[var(--text-helper)]">
                <tr>
                  <th className="px-4 py-3">Kursus</th>
                  <th className="px-4 py-3">Kategori / Level</th>
                  <th className="px-4 py-3 text-right">Harga</th>
                  <th className="px-4 py-3 text-center">Modul</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredCourses.map((c) => (
                  <tr key={c.id} className="hover:bg-[var(--bg-base)]/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[var(--text-primary)]">{c.title}</p>
                      <p className="font-mono text-xs text-[var(--text-helper)]">{c.id}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                      {c.category} • {c.level}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      {formatCurrencyIdr(c.price_idr)}
                    </td>
                    <td className="px-4 py-3 text-center tabular-nums">{c.module_count || 0}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void loadModulesForCourse(c)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold hover:bg-[var(--bg-interactive)]"
                        >
                          <Layers size={14} aria-hidden="true" />
                          Modul
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCourse(c);
                            setCourseDrawerOpen(true);
                          }}
                          aria-label={`Edit ${c.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-interactive)]"
                        >
                          <Pencil size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            triggerStepUp(
                              'courses.delete',
                              `Arsipkan Kursus ${c.id}`,
                              `Kursus "${c.title}" akan diarsipkan (soft-delete).`,
                              async (stepUpToken) => {
                                const res = await callGas('courses.delete', {
                                  id: c.id,
                                  expected_updated_at: c.updated_at,
                                  stepUpToken
                                });
                                setStepUpState((prev) => ({ ...prev, open: false }));
                                if (isGasOk(res)) {
                                  onToast('success', 'Kursus diarsipkan');
                                  await refreshAll();
                                } else {
                                  onToast('error', 'Gagal menghapus kursus', res.message);
                                }
                              }
                            )
                          }
                          aria-label={`Hapus ${c.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--danger-solid)]/30 text-[var(--danger-solid)] hover:bg-[var(--danger-soft-bg)]"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Card View (<768px — Gate W-11) */}
          <div className="space-y-3 p-4 md:hidden">
            {filteredCourses.map((c) => (
              <div
                key={c.id}
                className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-[var(--text-primary)]">{c.title}</p>
                  <StatusBadge status={c.status} />
                </div>
                <p className="font-mono text-xs text-[var(--text-helper)]">
                  {c.id} • {c.category}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-bold tabular-nums text-[var(--text-primary)]">
                    {formatCurrencyIdr(c.price_idr)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void loadModulesForCourse(c)}
                      className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold"
                    >
                      Modul ({c.module_count || 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCourse(c);
                        setCourseDrawerOpen(true);
                      }}
                      aria-label={`Edit ${c.title}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                    >
                      <Pencil size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Course Create / Edit Drawer */}
        <CourseFormDrawer
          open={courseDrawerOpen}
          course={editingCourse}
          onClose={() => setCourseDrawerOpen(false)}
          onSaved={async () => {
            setCourseDrawerOpen(false);
            await refreshAll();
          }}
          onRequestFileDelete={(course) =>
            triggerStepUp(
              'file.delete',
              'Hapus Thumbnail Kursus',
              'Thumbnail sampul akan dihapus dari Google Drive.',
              async (stepUpToken) => {
                const res = await callGas('file.delete', {
                  entity: 'COURSES',
                  entityId: course.id,
                  fileId: course.thumbnail_file_id,
                  stepUpToken
                });
                setStepUpState((prev) => ({ ...prev, open: false }));
                if (isGasOk(res)) {
                  onToast('success', 'Thumbnail dihapus');
                  await refreshAll();
                } else {
                  onToast('error', 'Gagal hapus file', res.message);
                }
              }
            )
          }
          onToast={onToast}
        />

        {/* Module Manager Drawer */}
        <ModuleManagerDrawer
          course={moduleDrawerCourse}
          modules={courseModules}
          loading={loadingModules}
          onClose={() => setModuleDrawerCourse(null)}
          onRefresh={() => (moduleDrawerCourse ? loadModulesForCourse(moduleDrawerCourse) : Promise.resolve())}
          onRequestDelete={(mod) =>
            triggerStepUp(
              'modules.delete',
              `Arsipkan Modul ${mod.id}`,
              `Modul "${mod.title}" akan diarsipkan.`,
              async (stepUpToken) => {
                const res = await callGas('modules.delete', {
                  id: mod.id,
                  expected_updated_at: mod.updated_at,
                  stepUpToken
                });
                setStepUpState((prev) => ({ ...prev, open: false }));
                if (isGasOk(res)) {
                  onToast('success', 'Modul diarsipkan');
                  if (moduleDrawerCourse) await loadModulesForCourse(moduleDrawerCourse);
                } else {
                  onToast('error', 'Gagal hapus modul', res.message);
                }
              }
            )
          }
          onToast={onToast}
        />

        <StepUpPinModal
          open={stepUpState.open}
          targetAction={stepUpState.targetAction}
          actionLabel={stepUpState.actionLabel}
          warningText={stepUpState.warningText}
          onCancel={() => setStepUpState((prev) => ({ ...prev, open: false }))}
          onVerified={stepUpState.onConfirmed}
        />
      </div>
    );
  }

  /* ---------- S09: Verifikasi Pembayaran & Progres Siswa (/admin/enrollments) ---------- */
  const filteredEnrollments = enrollments.filter((e) => {
    if (enrollStatusFilter !== 'Semua' && e.payment_status !== enrollStatusFilter) return false;
    if (enrollSearch.trim()) {
      const q = enrollSearch.trim().toLowerCase();
      if (!`${e.id} ${e.student_name} ${e.student_email} ${e.course_title}`.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });

  const handleVerifyDecision = async (decision: 'APPROVED' | 'REJECTED') => {
    if (!verifyingEnrollment) return;
    if (decision === 'REJECTED' && !adminNotes.trim()) {
      onToast('warning', 'Catatan wajib diisi', 'Sertakan alasan penolakan pada kolom catatan admin.');
      return;
    }
    const res = await callGas('enrollments.verify', {
      id: verifyingEnrollment.id,
      expected_updated_at: verifyingEnrollment.updated_at,
      decision,
      admin_notes: adminNotes.trim()
    });
    if (isGasOk(res)) {
      onToast(
        'success',
        decision === 'APPROVED' ? 'Pembayaran disetujui' : 'Pembayaran ditolak'
      );
      setVerifyingEnrollment(null);
      await refreshAll();
    } else {
      onToast('error', 'Verifikasi gagal', res.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
          Verifikasi Pembayaran &amp; Progres Siswa
        </h1>
        <button
          type="button"
          onClick={exportEnrollmentsCsv}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
        >
          <Download size={15} aria-hidden="true" />
          Ekspor CSV
        </button>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)]">
        <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <label htmlFor="admin-enroll-search" className="sr-only">
              Cari siswa atau ID pendaftaran
            </label>
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-helper)]"
              aria-hidden="true"
            />
            <input
              id="admin-enroll-search"
              type="search"
              value={enrollSearch}
              onChange={(e) => setEnrollSearch(e.target.value)}
              placeholder="Cari nama siswa, email, atau ID..."
              className="min-h-[40px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] pl-9 pr-3 text-base sm:text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {['Semua', 'WAITING_VERIFICATION', 'PENDING_PAYMENT', 'APPROVED', 'REJECTED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setEnrollStatusFilter(st)}
                className={`min-h-[36px] rounded-full border px-3 py-1 text-xs font-semibold ${
                  enrollStatusFilter === st
                    ? 'border-[var(--outline)] bg-[var(--secondary-solid)] text-[var(--secondary-text-on-solid)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-base)] text-xs font-semibold text-[var(--text-helper)]">
              <tr>
                <th className="px-4 py-3">Siswa &amp; ID</th>
                <th className="px-4 py-3">Kursus</th>
                <th className="px-4 py-3 text-right">Nominal</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Bukti Drive (Privat)</th>
                <th className="px-4 py-3">Progres</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredEnrollments.map((enr) => (
                <tr key={enr.id} className="hover:bg-[var(--bg-base)]/60">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[var(--text-primary)]">{enr.student_name}</p>
                    <p className="font-mono text-xs text-[var(--text-helper)]">
                      {enr.id} • {enr.student_email}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">{enr.course_title}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatCurrencyIdr(enr.amount_idr)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={enr.payment_status} />
                  </td>
                  <td className="px-4 py-3">
                    {enr.payment_proof_file_url ? (
                      <a
                        href={enr.payment_proof_file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--script-accent)] hover:underline"
                      >
                        <ExternalLink size={13} aria-hidden="true" />
                        Buka Bukti Privat
                      </a>
                    ) : (
                      <span className="text-xs text-[var(--text-helper)]">Belum diunggah</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs tabular-nums">
                    {enr.progress ? `${enr.progress.progress_percent}%` : '0%'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setVerifyingEnrollment(enr);
                          setAdminNotes(enr.admin_notes || '');
                        }}
                        className="min-h-[36px] rounded-lg border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold hover:bg-[var(--bg-interactive)]"
                      >
                        Verifikasi
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          triggerStepUp(
                            'enrollments.delete',
                            `Arsipkan Pendaftaran ${enr.id}`,
                            `Pendaftaran milik ${enr.student_name} akan diarsipkan.`,
                            async (stepUpToken) => {
                              const res = await callGas('enrollments.delete', {
                                id: enr.id,
                                expected_updated_at: enr.updated_at,
                                stepUpToken
                              });
                              setStepUpState((prev) => ({ ...prev, open: false }));
                              if (isGasOk(res)) {
                                onToast('success', 'Pendaftaran diarsipkan');
                                await refreshAll();
                              } else {
                                onToast('error', 'Gagal menghapus pendaftaran', res.message);
                              }
                            }
                          )
                        }
                        aria-label={`Hapus ${enr.id}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--danger-solid)]/30 text-[var(--danger-solid)] hover:bg-[var(--danger-soft-bg)]"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="space-y-3 p-4 md:hidden">
          {filteredEnrollments.map((enr) => (
            <div
              key={enr.id}
              className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">{enr.student_name}</p>
                  <p className="font-mono text-xs text-[var(--text-helper)]">{enr.id}</p>
                </div>
                <StatusBadge status={enr.payment_status} />
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {enr.course_title} • <span className="font-semibold tabular-nums">{formatCurrencyIdr(enr.amount_idr)}</span>
              </p>
              <div className="flex items-center justify-between text-xs">
                <span>Progres: {enr.progress ? `${enr.progress.progress_percent}%` : '0%'}</span>
                {enr.payment_proof_file_url && (
                  <a
                    href={enr.payment_proof_file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[var(--script-accent)]"
                  >
                    <ExternalLink size={13} aria-hidden="true" />
                    Bukti Privat
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setVerifyingEnrollment(enr);
                  setAdminNotes(enr.admin_notes || '');
                }}
                className="min-h-[42px] w-full rounded-lg lf-shadow-sm lf-press border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-4 py-2 text-xs font-bold text-[var(--accent-text-on-solid)]"
              >
                Tinjau &amp; Verifikasi
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Verification Drawer */}
      <SlideOverDrawer
        open={Boolean(verifyingEnrollment)}
        title="Verifikasi Pembayaran"
        subtitle={verifyingEnrollment ? `${verifyingEnrollment.id} • ${verifyingEnrollment.student_name}` : ''}
        onClose={() => setVerifyingEnrollment(null)}
      >
        {verifyingEnrollment && (
          <div className="space-y-5">
            <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-helper)]">Status Saat Ini</span>
                <StatusBadge status={verifyingEnrollment.payment_status} />
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-helper)]">Kursus</span>
                <span className="font-semibold">{verifyingEnrollment.course_title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-helper)]">Nominal</span>
                <span className="font-bold tabular-nums">{formatCurrencyIdr(verifyingEnrollment.amount_idr)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-helper)]">WhatsApp</span>
                <span className="font-mono text-xs">{verifyingEnrollment.student_whatsapp}</span>
              </div>
              {verifyingEnrollment.tracking_token && (
                <div className="border-t border-[var(--border-subtle)] pt-2">
                  <span className="block text-xs text-[var(--text-helper)]">Kode Akses Siswa</span>
                  <code className="break-all font-mono text-xs font-semibold">
                    {verifyingEnrollment.tracking_token}
                  </code>
                </div>
              )}
            </div>

            {verifyingEnrollment.payment_proof_file_url ? (
              <a
                href={verifyingEnrollment.payment_proof_file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 py-2 text-sm font-semibold text-[var(--script-accent)] hover:bg-[var(--bg-interactive)]"
              >
                <ExternalLink size={16} aria-hidden="true" />
                Buka Bukti Transfer di Google Drive (Privat)
              </a>
            ) : (
              <p className="rounded-lg bg-[var(--warning-soft-bg)] p-3 text-xs font-medium text-[var(--warning-soft-text)]">
                Siswa belum mengunggah bukti transfer.
              </p>
            )}

            <div>
              <label htmlFor="verify-admin-notes" className="block text-sm font-medium text-[var(--text-primary)]">
                Catatan Admin (wajib jika menolak)
              </label>
              <textarea
                id="verify-admin-notes"
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 text-base sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => void handleVerifyDecision('REJECTED')}
                className="min-h-[44px] rounded-lg bg-[var(--danger-solid)] px-4 py-2 text-sm font-semibold text-[var(--danger-text-on-solid)]"
              >
                Tolak Pembayaran
              </button>
              <button
                type="button"
                onClick={() => void handleVerifyDecision('APPROVED')}
                className="min-h-[44px] rounded-lg bg-[var(--success-solid)] px-4 py-2 text-sm font-semibold text-[var(--success-text-on-solid)]"
              >
                Setujui Pembayaran
              </button>
            </div>
          </div>
        )}
      </SlideOverDrawer>

      <StepUpPinModal
        open={stepUpState.open}
        targetAction={stepUpState.targetAction}
        actionLabel={stepUpState.actionLabel}
        warningText={stepUpState.warningText}
        onCancel={() => setStepUpState((prev) => ({ ...prev, open: false }))}
        onVerified={stepUpState.onConfirmed}
      />
    </div>
  );
};

/* ---------- Sub-Drawer: Course Create/Edit ---------- */
const CourseFormDrawer: React.FC<{
  open: boolean;
  course: CourseRecord | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
  onRequestFileDelete: (course: CourseRecord) => void;
  onToast: (v: ToastVariant, t: string, d?: string) => void;
}> = ({ open, course, onClose, onSaved, onRequestFileDelete, onToast }) => {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Pengembangan Web');
  const [level, setLevel] = useState('Pemula');
  const [instructor, setInstructor] = useState('');
  const [summary, setSummary] = useState('');
  const [priceIdr, setPriceIdr] = useState('0');
  const [durationMinutes, setDurationMinutes] = useState('120');
  const [status, setStatus] = useState<CourseStatus>('DRAFT');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (course) {
      setTitle(course.title);
      setSlug(course.slug);
      setCategory(course.category);
      setLevel(course.level);
      setInstructor(course.instructor_name);
      setSummary(course.summary);
      setPriceIdr(String(course.price_idr));
      setDurationMinutes(String(course.duration_minutes));
      setStatus(course.status);
    } else {
      setTitle('');
      setSlug('');
      setCategory('Pengembangan Web');
      setLevel('Pemula');
      setInstructor('');
      setSummary('');
      setPriceIdr('0');
      setDurationMinutes('120');
      setStatus('DRAFT');
    }
  }, [course, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload: Record<string, unknown> = {
      title: title.trim(),
      slug: slug.trim() || title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: category.trim(),
      level: level.trim(),
      instructor_name: instructor.trim(),
      summary: summary.trim(),
      price_idr: Number(priceIdr) || 0,
      duration_minutes: Number(durationMinutes) || 0,
      status
    };

    const res = course
      ? await callGas('courses.update', {
          ...payload,
          id: course.id,
          expected_updated_at: course.updated_at
        })
      : await callGas('courses.create', payload);

    setSaving(false);
    if (isGasOk(res)) {
      onToast('success', course ? 'Kursus diperbarui' : 'Kursus dibuat');
      await onSaved();
    } else {
      onToast('error', 'Gagal menyimpan kursus', res.message);
    }
  };

  return (
    <SlideOverDrawer
      open={open}
      title={course ? 'Edit Kursus' : 'Tambah Kursus Baru'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="c-title" className="block text-sm font-medium">Judul Kursus</label>
          <input id="c-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 text-base sm:text-sm" />
        </div>
        <div>
          <label htmlFor="c-slug" className="block text-sm font-medium">Slug URL</label>
          <input id="c-slug" required value={slug} onChange={(e) => setSlug(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 font-mono text-base sm:text-sm" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="c-cat" className="block text-sm font-medium">Kategori</label>
            <input id="c-cat" required value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 text-base sm:text-sm" />
          </div>
          <div>
            <label htmlFor="c-lvl" className="block text-sm font-medium">Tingkat</label>
            <input id="c-lvl" required value={level} onChange={(e) => setLevel(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 text-base sm:text-sm" />
          </div>
        </div>
        <div>
          <label htmlFor="c-inst" className="block text-sm font-medium">Nama Pengajar</label>
          <input id="c-inst" required value={instructor} onChange={(e) => setInstructor(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 text-base sm:text-sm" />
        </div>
        <div>
          <label htmlFor="c-sum" className="block text-sm font-medium">Ringkasan</label>
          <textarea id="c-sum" rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 text-base sm:text-sm" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="c-price" className="block text-xs font-medium">Harga (IDR)</label>
            <input id="c-price" type="number" min={0} value={priceIdr} onChange={(e) => setPriceIdr(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 text-base sm:text-sm" />
          </div>
          <div>
            <label htmlFor="c-dur" className="block text-xs font-medium">Durasi (mnt)</label>
            <input id="c-dur" type="number" min={0} value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 text-base sm:text-sm" />
          </div>
          <div>
            <label htmlFor="c-status" className="block text-xs font-medium">Status</label>
            <select id="c-status" value={status} onChange={(e) => setStatus(e.target.value as CourseStatus)} className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 text-base sm:text-sm">
              <option value="DRAFT">DRAFT</option>
              <option value="PUBLISHED">PUBLISHED</option>
            </select>
          </div>
        </div>
        <button type="submit" disabled={saving} className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg lf-shadow-sm lf-press border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-4 py-2 text-sm font-bold text-[var(--accent-text-on-solid)] disabled:opacity-50">
          {saving && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          Simpan Kursus
        </button>
      </form>

      {course && (
        <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-5">
          <ImageUploader
            entity="COURSES"
            entityId={course.id}
            mode="image"
            label="Thumbnail Sampul Kursus (Publik)"
            helperText="Gambar JPEG/PNG/WebP maks. 1 MB."
            isPrivate={false}
            onSuccess={() => {
              onToast('success', 'Thumbnail diperbarui');
              void onSaved();
            }}
          />
          {course.thumbnail_file_id && (
            <button
              type="button"
              onClick={() => onRequestFileDelete(course)}
              className="text-xs font-semibold text-[var(--danger-solid)] hover:underline"
            >
              Hapus Thumbnail Saat Ini (Step-Up PIN)
            </button>
          )}
        </div>
      )}
    </SlideOverDrawer>
  );
};

/* ---------- Sub-Drawer: Module Manager ---------- */
const ModuleManagerDrawer: React.FC<{
  course: CourseRecord | null;
  modules: ModuleRecord[];
  loading: boolean;
  onClose: () => void;
  onRefresh: () => Promise<void>;
  onRequestDelete: (mod: ModuleRecord) => void;
  onToast: (v: ToastVariant, t: string, d?: string) => void;
}> = ({ course, modules, loading, onClose, onRefresh, onRequestDelete, onToast }) => {
  const [editingMod, setEditingMod] = useState<ModuleRecord | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contentType, setContentType] = useState<ModuleContentType>('VIDEO');
  const [videoUrl, setVideoUrl] = useState('');
  const [contentHtml, setContentHtml] = useState('');
  const [order, setOrder] = useState('1');
  const [duration, setDuration] = useState('30');
  const [unlockDays, setUnlockDays] = useState('0');
  const [isFree, setIsFree] = useState(false);
  const [status, setStatus] = useState<ModuleStatus>('PUBLISHED');
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingMod(null);
    setTitle('');
    setDescription('');
    setContentType('VIDEO');
    setVideoUrl('');
    setContentHtml('');
    setOrder(String(modules.length + 1));
    setDuration('30');
    setUnlockDays('0');
    setIsFree(false);
    setStatus('PUBLISHED');
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course) return;
    setSaving(true);
    const payload: Record<string, unknown> = {
      course_id: course.id,
      module_order: Number(order) || 1,
      title: title.trim(),
      description: description.trim(),
      content_type: contentType,
      video_embed_url: videoUrl.trim(),
      content_html: contentType === 'WEBBOOK' ? contentHtml.trim() : '',
      duration_minutes: Number(duration) || 0,
      unlock_after_days: Number(unlockDays) || 0,
      is_free_preview: isFree,
      status
    };
    const res = editingMod
      ? await callGas('modules.update', {
          ...payload,
          id: editingMod.id,
          expected_updated_at: editingMod.updated_at
        })
      : await callGas('modules.create', payload);

    setSaving(false);
    if (isGasOk(res)) {
      onToast('success', editingMod ? 'Modul diperbarui' : 'Modul ditambahkan');
      resetForm();
      await onRefresh();
    } else {
      onToast('error', 'Gagal menyimpan modul', res.message);
    }
  };

  return (
    <SlideOverDrawer
      open={Boolean(course)}
      title={course ? `Modul: ${course.title}` : 'Kelola Modul'}
      subtitle="Tambah/ubah modul video dan unggah materi PDF privat (Gate U-10)."
      onClose={onClose}
    >
      <div className="space-y-6">
        <form onSubmit={handleSaveModule} className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--script-accent)]">
            {editingMod ? `Edit Modul ${editingMod.id}` : 'Tambah Modul Baru'}
          </p>
          <div>
            <label htmlFor="m-title" className="block text-xs font-medium">Judul Modul</label>
            <input id="m-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-base sm:text-sm" />
          </div>
          <div>
            <label htmlFor="m-desc" className="block text-xs font-medium">Deskripsi Singkat</label>
            <input id="m-desc" value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-base sm:text-sm" />
          </div>
          <div>
            <label htmlFor="m-type" className="block text-xs font-medium">Tipe Konten Modul</label>
            <select id="m-type" value={contentType} onChange={(e) => setContentType(e.target.value as ModuleContentType)} className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-base sm:text-sm">
              <option value="VIDEO">VIDEO (Pemutar Embed)</option>
              <option value="WEBBOOK">WEBBOOK (Bacaan &amp; Lembar Kerja Interaktif)</option>
            </select>
          </div>
          {contentType === 'VIDEO' ? (
            <div>
              <label htmlFor="m-video" className="block text-xs font-medium">URL Embed Video (https://)</label>
              <input id="m-video" type="url" required value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://www.youtube.com/embed/..." className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono text-base sm:text-sm" />
            </div>
          ) : (
            <div>
              <label htmlFor="m-html" className="block text-xs font-medium">Konten HTML WebBook (maks. 48.000 karakter)</label>
              <textarea id="m-html" required rows={6} value={contentHtml} onChange={(e) => setContentHtml(e.target.value)} placeholder="<article><h2>Bab 1...</h2>...</article>" className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 font-mono text-xs" />
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="m-ord" className="block text-xs font-medium">Urutan</label>
              <input id="m-ord" type="number" min={1} value={order} onChange={(e) => setOrder(e.target.value)} className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-base sm:text-sm" />
            </div>
            <div>
              <label htmlFor="m-dur" className="block text-xs font-medium">Menit</label>
              <input id="m-dur" type="number" min={0} value={duration} onChange={(e) => setDuration(e.target.value)} className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-base sm:text-sm" />
            </div>
            <div>
              <label htmlFor="m-st" className="block text-xs font-medium">Status</label>
              <select id="m-st" value={status} onChange={(e) => setStatus(e.target.value as ModuleStatus)} className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-base sm:text-sm">
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="DRAFT">DRAFT</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="m-drip" className="block text-xs font-medium">Drip Content — Buka Setelah H+ (hari, 0 = langsung terbuka)</label>
            <input id="m-drip" type="number" min={0} value={unlockDays} onChange={(e) => setUnlockDays(e.target.value)} className="mt-1 min-h-[38px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs tabular-nums" />
          </div>
          <label className="flex min-h-[36px] items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
            <input type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} />
            Jadikan pratinjau gratis (terbuka di halaman publik)
          </label>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-lg lf-shadow-sm lf-press border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-4 py-2 text-xs font-bold text-[var(--accent-text-on-solid)]">
              {editingMod ? 'Simpan Perubahan' : 'Tambah Modul'}
            </button>
            {editingMod && (
              <button type="button" onClick={resetForm} className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-semibold">
                Batal
              </button>
            )}
          </div>
        </form>

        {loading ? (
          <p className="text-xs text-[var(--text-helper)]">Memuat modul...</p>
        ) : (
          <div className="space-y-3">
            {modules.map((m) => (
              <div key={m.id} className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {m.module_order}. {m.title}
                    </p>
                    <p className="text-xs text-[var(--text-helper)]">
                      {formatDurationMinutes(m.duration_minutes)} • {m.is_free_preview ? 'Pratinjau Gratis' : 'Berbayar'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMod(m);
                        setTitle(m.title);
                        setDescription(m.description);
                        setVideoUrl(m.video_embed_url || '');
                        setOrder(String(m.module_order));
                        setDuration(String(m.duration_minutes));
                        setIsFree(m.is_free_preview);
                        setStatus(m.status);
                      }}
                      aria-label={`Edit modul ${m.title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)]"
                    >
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDelete(m)}
                      aria-label={`Hapus modul ${m.title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--danger-solid)]/30 text-[var(--danger-solid)]"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <ImageUploader
                  entity="MODULES"
                  entityId={m.id}
                  mode="document"
                  label="Unggah Materi Modul (PDF/DOCX/PPTX/ZIP)"
                  helperText="Maks. 10 MB — disimpan privat di Drive (Gate U-10)."
                  isPrivate
                  onSuccess={() => {
                    onToast('success', 'Materi modul diunggah');
                    void onRefresh();
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </SlideOverDrawer>
  );
};
