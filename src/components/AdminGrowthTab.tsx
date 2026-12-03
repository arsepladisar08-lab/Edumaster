// FILE: src/components/AdminGrowthTab.tsx
// Admin Growth Suite: Coupon Manager (coupons.list/create/delete) & Affiliate Manager (affiliates.list/create)
import React, { useEffect, useState } from 'react';
import { Copy, Loader2, Plus, Tag, Trash2, Users } from 'lucide-react';
import { callGas, isGasOk } from '../lib/gasClient';
import { formatCurrencyIdr } from '../lib/driveImage';
import type { AffiliateRecord, CouponRecord } from '../types/contract';
import type { ToastVariant } from './SonnerToast';

interface AdminGrowthTabProps {
  onRequestDeleteCoupon: (coupon: CouponRecord, onDone: () => void) => void;
  onToast: (v: ToastVariant, t: string, d?: string) => void;
}

export const AdminGrowthTab: React.FC<AdminGrowthTabProps> = ({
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
