// FILE: src/lib/driveImage.ts
// Gate W-08 (public Drive images) & Gate U-07 (safe IDR currency formatting)

export function driveImageUrl(fileId: string | null | undefined, width = 800): string {
  const cleanId = String(fileId || '').trim();
  if (!cleanId) return '';
  const w = Math.max(64, Math.min(2400, Math.floor(width)));
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(cleanId)}&sz=w${w}`;
}

export function driveImageFallbackUrl(fileId: string | null | undefined, width = 800): string {
  const cleanId = String(fileId || '').trim();
  if (!cleanId) return '';
  const w = Math.max(64, Math.min(2400, Math.floor(width)));
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(cleanId)}=w${w}`;
}

const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0
});

/**
 * Gate U-07: Never mask null/undefined/NaN as "Rp 0".
 */
export function formatCurrencyIdr(value: unknown): string {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
    return '-';
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return 'Data tidak valid';
  }
  if (num === 0) {
    return '{{HARGA_KURSUS}}';
  }
  return idrFormatter.format(num);
}

export function formatDurationMinutes(minutes: unknown): string {
  const num = Number(minutes);
  if (!Number.isFinite(num) || num <= 0) return '-';
  const hrs = Math.floor(num / 60);
  const mins = num % 60;
  if (hrs === 0) return `${mins} mnt`;
  if (mins === 0) return `${hrs} jam`;
  return `${hrs} jam ${mins} mnt`;
}
