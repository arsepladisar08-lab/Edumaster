// FILE: src/lib/gasClient.ts
// Single decoupled transport to Google Apps Script /exec (POST text/plain;charset=utf-8)
import type { ActionName, GasEnvelope, SessionInfo, StudentProfile } from '../types/contract';

const SESSION_STORAGE_KEY = 'edumaster_admin_session_v1';
const STUDENT_SESSION_KEY = 'edumaster_student_session_v1';
const RUNTIME_URL_KEY = 'edumaster_sim_exec_url';
const REQUEST_TIMEOUT_MS = 20000;

export interface StoredStudentSession {
  session: SessionInfo;
  student: StudentProfile;
}

let memorySession: SessionInfo | null = null;
let memoryStudentSession: StoredStudentSession | null = null;
let runtimeOverrideUrl = '';

const ENV_EXEC_URL = String(import.meta.env.VITE_GAS_EXEC_URL || '').trim();
export const GOOGLE_CLIENT_ID = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

export function isSimulationMode(): boolean {
  if (!ENV_EXEC_URL) return true;
  if (ENV_EXEC_URL.includes('REPLACE_WITH_DEPLOYMENT_ID')) return true;
  return false;
}

export function getExecUrl(): string {
  if (!isSimulationMode()) return ENV_EXEC_URL;
  if (runtimeOverrideUrl) return runtimeOverrideUrl;
  try {
    const saved = window.sessionStorage.getItem(RUNTIME_URL_KEY);
    if (saved) {
      runtimeOverrideUrl = saved;
      return saved;
    }
  } catch {
    // Ignore sessionStorage restrictions
  }
  return '';
}

export function setRuntimeExecUrl(url: string): void {
  if (!isSimulationMode()) return;
  runtimeOverrideUrl = url.trim();
  try {
    if (runtimeOverrideUrl) {
      window.sessionStorage.setItem(RUNTIME_URL_KEY, runtimeOverrideUrl);
    } else {
      window.sessionStorage.removeItem(RUNTIME_URL_KEY);
    }
  } catch {
    // Ignore
  }
}

export function getSession(): SessionInfo | null {
  if (memorySession) return memorySession;
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SessionInfo;
      if (parsed && parsed.token) {
        memorySession = parsed;
        return parsed;
      }
    }
  } catch {
    // Ignore
  }
  return null;
}

export function saveSession(session: SessionInfo): void {
  memorySession = session;
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Keep in memory
  }
}

export function clearSession(): void {
  memorySession = null;
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function getStudentSession(): StoredStudentSession | null {
  if (memoryStudentSession) return memoryStudentSession;
  try {
    const raw = window.sessionStorage.getItem(STUDENT_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredStudentSession;
      if (parsed && parsed.session && parsed.session.token) {
        memoryStudentSession = parsed;
        return parsed;
      }
    }
  } catch {
    // Ignore
  }
  return null;
}

export function saveStudentSession(data: StoredStudentSession): void {
  memoryStudentSession = data;
  try {
    window.sessionStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(data));
  } catch {
    // Keep in memory
  }
}

export function clearStudentSession(): void {
  memoryStudentSession = null;
  try {
    window.sessionStorage.removeItem(STUDENT_SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function generateIdemKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'idem-' + Date.now().toString(36) + '-' + performance.now().toString(36).replace('.', '');
}

export function isGasOk<T>(env: GasEnvelope<T>): env is GasEnvelope<T> & { status: 'success'; code: 'OK' } {
  return env.status === 'success' && env.code === 'OK';
}

export interface CallGasOptions {
  requireIdem?: boolean;
  idemKey?: string;
  includeAuth?: boolean;
  authRole?: 'admin' | 'student';
  retryable?: boolean;
}

const MUTATION_ACTIONS = new Set<ActionName>([
  'auth.setCredentials',
  'courses.create',
  'courses.update',
  'courses.delete',
  'modules.create',
  'modules.update',
  'modules.delete',
  'enrollments.create',
  'enrollments.verify',
  'enrollments.delete',
  'progress.record',
  'file.upload',
  'file.delete',
  'admin.purgeSeed',
  'student.register',
  'student.claimToken',
  'coupons.create',
  'coupons.delete',
  'affiliates.create'
]);

export async function callGas<T = unknown>(
  action: ActionName,
  payload: Record<string, unknown> = {},
  options: CallGasOptions = {}
): Promise<GasEnvelope<T>> {
  const execUrl = getExecUrl();
  if (!execUrl) {
    return {
      status: 'error',
      data: null,
      message: 'URL Web App Google Apps Script (/exec) belum dikonfigurasi pada VITE_GAS_EXEC_URL.',
      code: 'VALIDATION_ERROR',
      meta: { timestamp: new Date().toISOString() }
    };
  }

  const isMutation = options.requireIdem ?? MUTATION_ACTIONS.has(action);
  const idem = isMutation ? options.idemKey || generateIdemKey() : null;
  const authRole = options.authRole || 'admin';
  const authToken =
    options.includeAuth === false
      ? null
      : authRole === 'student'
        ? getStudentSession()?.session.token || null
        : getSession()?.token || null;

  const canRetry = options.retryable ?? (!isMutation || Boolean(idem));
  const maxRetries = canRetry ? 2 : 0;

  let attempt = 0;

  while (attempt <= maxRetries) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(execUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        signal: controller.signal,
        body: JSON.stringify({
          action,
          v: 1,
          auth: authToken,
          idem,
          payload
        })
      });

      window.clearTimeout(timer);
      const rawText = await response.text();
      let envelope: GasEnvelope<T>;
      try {
        envelope = JSON.parse(rawText) as GasEnvelope<T>;
      } catch {
        return {
          status: 'error',
          data: null,
          message: 'Respons server bukan JSON valid. Pastikan deployment Apps Script aktif.',
          code: 'INTERNAL_ERROR',
          meta: { timestamp: new Date().toISOString() }
        };
      }

      if (envelope.code === 'FORBIDDEN' && envelope.meta?.sessionExpired === true) {
        if (authRole === 'student') {
          clearStudentSession();
        } else {
          clearSession();
        }
      }

      if (envelope.code === 'LOCK_TIMEOUT' && attempt < maxRetries) {
        attempt += 1;
        await new Promise((r) => window.setTimeout(r, 400 * Math.pow(2, attempt)));
        continue;
      }

      return envelope;
    } catch (err) {
      window.clearTimeout(timer);
      if (attempt < maxRetries) {
        attempt += 1;
        await new Promise((r) => window.setTimeout(r, 400 * Math.pow(2, attempt)));
        continue;
      }
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      return {
        status: 'error',
        data: null,
        message: isAbort
          ? 'Permintaan melebihi batas waktu (20 detik). Periksa koneksi lalu coba lagi.'
          : 'Gagal terhubung ke server Apps Script. Periksa koneksi internet Anda.',
        code: 'INTERNAL_ERROR',
        meta: { timestamp: new Date().toISOString() }
      };
    }
  }

  return {
    status: 'error',
    data: null,
    message: 'Permintaan gagal setelah beberapa percobaan.',
    code: 'INTERNAL_ERROR',
    meta: { timestamp: new Date().toISOString() }
  };
}


const ATTRIBUTION_KEY = 'edumaster_attribution_v1';

export interface SavedAttribution {
  affiliate_code: string;
  utm_source: string;
  utm_campaign: string;
}

export function captureAttributionFromUrl(): void {
  try {
    const params = new URLSearchParams(window.location.search);
    const ref = (params.get('ref') || '').trim().toUpperCase();
    const utmSource = (params.get('utm_source') || '').trim();
    const utmCampaign = (params.get('utm_campaign') || '').trim();
    if (!ref && !utmSource && !utmCampaign) return;
    const prev = getSavedAttribution();
    const next: SavedAttribution = {
      affiliate_code: ref || prev.affiliate_code,
      utm_source: utmSource || prev.utm_source,
      utm_campaign: utmCampaign || prev.utm_campaign
    };
    window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
}

export function getSavedAttribution(): SavedAttribution {
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedAttribution>;
      return {
        affiliate_code: String(parsed.affiliate_code || ''),
        utm_source: String(parsed.utm_source || ''),
        utm_campaign: String(parsed.utm_campaign || '')
      };
    }
  } catch {
    // Ignore
  }
  return { affiliate_code: '', utm_source: '', utm_campaign: '' };
}
