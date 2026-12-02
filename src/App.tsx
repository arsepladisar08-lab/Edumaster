// FILE: src/App.tsx
// Lime Forest Stitch UI — Main SPA Router, Public Sticky Navbar, Admin App Shell
// (240px Left Sidebar Desktop + Mobile Bottom Nav lg:hidden), Light/Dark Theme Toggle,
// and Production-Isolated Simulation Bar (Gate W-09)
import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  LogOut,
  Sun,
  Moon,
  Shield,
  KeyRound
} from 'lucide-react';
import {
  callGas,
  clearSession,
  getExecUrl,
  getSession,
  isSimulationMode,
  setRuntimeExecUrl
} from './lib/gasClient';
import { PublicViews, type PublicRoute } from './components/PublicViews';
import { AdminLoginScreen, AdminViews, type AdminTab } from './components/AdminViews';
import { SonnerToastStack, type ToastItem, type ToastVariant } from './components/SonnerToast';
import type { SessionInfo } from './types/contract';

type AppMode = 'public' | 'admin_login' | 'admin_app';

const BrandMark: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span className="inline-flex items-center gap-2.5">
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[var(--outline)] bg-[var(--accent-solid)] text-sm font-extrabold text-[var(--accent-text-on-solid)]">
      E
    </span>
    <span className="font-editorial text-lg font-extrabold tracking-tight text-[var(--text-primary)]">
      {compact ? 'EduMaster' : 'EduMaster Digital'}
    </span>
  </span>
);

export default function App() {
  const [mode, setMode] = useState<AppMode>('public');
  const [publicRoute, setPublicRoute] = useState<PublicRoute>({ view: 'catalog' });
  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');
  const [session, setSession] = useState<SessionInfo | null>(() => getSession());
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [simUrlInput, setSimUrlInput] = useState(() => getExecUrl());

  const showSimulationControls = isSimulationMode();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const addToast = (variant: ToastVariant, title: string, description?: string) => {
    const id = `${Date.now()}-${Math.floor(performance.now())}`;
    setToasts((prev) => [...prev.slice(-3), { id, variant, title, description }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const handleAdminLogout = async () => {
    await callGas('auth.logout', {});
    clearSession();
    setSession(null);
    setMode('public');
    setPublicRoute({ view: 'catalog' });
    addToast('info', 'Sesi Admin berakhir');
  };

  const openAdminArea = () => {
    const current = getSession();
    if (current) {
      setSession(current);
      setMode('admin_app');
    } else {
      setMode('admin_login');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)]">
      {/* Gate W-09: Runtime /exec URL bar ONLY visible when VITE_GAS_EXEC_URL is unset */}
      {showSimulationControls && (
        <div className="border-b border-[var(--warning-solid)]/40 bg-[var(--warning-soft-bg)] px-4 py-2 text-xs text-[var(--warning-soft-text)]">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-semibold">
              Mode Preview Lokal — URL produksi VITE_GAS_EXEC_URL belum diatur.
            </span>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setRuntimeExecUrl(simUrlInput);
                addToast('info', 'URL /exec preview disimpan di sessionStorage');
              }}
              className="flex flex-1 items-center gap-2 sm:max-w-md"
            >
              <label htmlFor="sim-exec-url" className="sr-only">
                URL Apps Script /exec
              </label>
              <input
                id="sim-exec-url"
                type="url"
                value={simUrlInput}
                onChange={(e) => setSimUrlInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="min-h-[34px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono text-xs text-[var(--text-primary)]"
              />
              <button
                type="submit"
                className="lf-shadow-sm lf-press min-h-[34px] rounded-lg border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-3 py-1 font-bold text-[var(--accent-text-on-solid)]"
              >
                Terapkan
              </button>
            </form>
          </div>
        </div>
      )}

      {mode === 'admin_app' && session ? (
        /* ---------- ADMIN APP SHELL (Lime Forest Sidebar + Mobile Bottom Nav lg:hidden) ---------- */
        <div className="flex min-h-screen">
          <aside className="hidden w-60 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:flex">
            <div className="flex h-16 items-center border-b border-[var(--border-subtle)] px-5">
              <button
                type="button"
                onClick={() => {
                  setMode('public');
                  setPublicRoute({ view: 'catalog' });
                }}
              >
                <BrandMark compact />
              </button>
            </div>
            <nav className="flex-1 space-y-1.5 p-3" aria-label="Navigasi Admin">
              {[
                { id: 'dashboard' as AdminTab, label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
                { id: 'courses' as AdminTab, label: 'Kurikulum', icon: <BookOpen size={18} /> },
                { id: 'enrollments' as AdminTab, label: 'Verifikasi', icon: <ClipboardCheck size={18} /> }
              ].map((nav) => {
                const active = adminTab === nav.id;
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => setAdminTab(nav.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-[var(--secondary-solid)] text-[var(--secondary-text-on-solid)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span aria-hidden="true">{nav.icon}</span>
                    {nav.label}
                  </button>
                );
              })}
            </nav>
            <div className="space-y-2.5 border-t border-[var(--border-subtle)] p-4 text-xs">
              <p className="font-mono text-[var(--text-helper)]">
                {showSimulationControls ? 'Preview Mode' : 'Terhubung /exec'} • v1.0.0
              </p>
              <button
                type="button"
                onClick={() => void handleAdminLogout()}
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
              >
                <LogOut size={15} aria-hidden="true" />
                Keluar Sesi
              </button>
            </div>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 backdrop-blur-md sm:px-6">
              <div className="lg:hidden">
                <BrandMark compact />
              </div>
              <span className="hidden text-xs font-semibold text-[var(--text-helper)] lg:inline">
                Panel Admin • Masuk sebagai <strong className="text-[var(--text-primary)]">{session.sub}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                  aria-label="Ganti tema terang atau gelap"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
                >
                  {theme === 'light' ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={() => void handleAdminLogout()}
                  aria-label="Keluar Sesi"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-primary)] lg:hidden"
                >
                  <LogOut size={16} aria-hidden="true" />
                </button>
              </div>
            </header>

            <main className="flex-1 p-4 pb-24 sm:p-6 lg:pb-8">
              <AdminViews activeTab={adminTab} onChangeTab={setAdminTab} onToast={addToast} />
            </main>
          </div>

          {/* Mobile Bottom Navigation (<1024px — Gate W-11) */}
          <nav
            aria-label="Navigasi Bawah Admin"
            className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1.5 lg:hidden"
          >
            {[
              { id: 'dashboard' as AdminTab, label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
              { id: 'courses' as AdminTab, label: 'Kurikulum', icon: <BookOpen size={18} /> },
              { id: 'enrollments' as AdminTab, label: 'Verifikasi', icon: <ClipboardCheck size={18} /> }
            ].map((nav) => {
              const active = adminTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setAdminTab(nav.id)}
                  className={`flex min-h-[44px] min-w-[78px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[11px] font-bold ${
                    active
                      ? 'bg-[var(--secondary-solid)] text-[var(--secondary-text-on-solid)]'
                      : 'text-[var(--text-helper)]'
                  }`}
                >
                  <span aria-hidden="true">{nav.icon}</span>
                  {nav.label}
                </button>
              );
            })}
          </nav>
        </div>
      ) : (
        /* ---------- PUBLIC & STUDENT SURFACE (Lime Forest Sticky Navbar) ---------- */
        <>
          <header className="sticky top-0 z-20 h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/95 backdrop-blur-md">
            <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
              <button
                type="button"
                onClick={() => {
                  setMode('public');
                  setPublicRoute({ view: 'catalog' });
                }}
              >
                <BrandMark />
              </button>

              <nav className="flex items-center gap-1.5 sm:gap-2.5" aria-label="Navigasi Publik">
                <button
                  type="button"
                  onClick={() => {
                    setMode('public');
                    setPublicRoute({ view: 'catalog' });
                  }}
                  className="hidden min-h-[40px] items-center rounded-xl px-3 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)] md:inline-flex"
                >
                  Katalog Kursus
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('public');
                    setPublicRoute({ view: 'learn_portal' });
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-interactive)] sm:text-sm"
                >
                  <KeyRound size={15} aria-hidden="true" />
                  <span>Ruang Belajar</span>
                </button>
                <button
                  type="button"
                  onClick={openAdminArea}
                  className="lf-shadow-sm lf-press inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 border-[var(--outline)] bg-[var(--accent-solid)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-text-on-solid)] sm:text-sm"
                >
                  <Shield size={14} aria-hidden="true" />
                  <span>Admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                  aria-label="Ganti tema terang atau gelap"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-interactive)]"
                >
                  {theme === 'light' ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
                </button>
              </nav>
            </div>
          </header>

          <main>
            {mode === 'admin_login' ? (
              <AdminLoginScreen
                onLoginSuccess={(s) => {
                  setSession(s);
                  setMode('admin_app');
                  setAdminTab('dashboard');
                  addToast('success', 'Berhasil masuk ke Panel Admin');
                }}
                onBackToCatalog={() => {
                  setMode('public');
                  setPublicRoute({ view: 'catalog' });
                }}
              />
            ) : (
              <PublicViews
                route={publicRoute}
                onNavigate={(next) => {
                  setMode('public');
                  setPublicRoute(next);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onToast={addToast}
              />
            )}
          </main>
        </>
      )}

      <SonnerToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
