// FILE: src/components/ImageUploader.tsx
// Gate W-09, W-11, U-10, G-09:
// - <canvas> compression <= 1 MB for images (COURSES thumbnail & ENROLLMENTS payment proof)
// - Supports private document uploads for MODULES (PDF/DOCX/PPTX/ZIP <= 10 MB)
// - NO capture attribute on <input type="file">
// - 5 states (idle, compressing, uploading, error, done) + RECOVERY retry
// - Strictly verifies uploadRes.status === 'success' && uploadRes.code === 'OK'
import React, { useRef, useState } from 'react';
import { Upload, CheckCircle2, AlertCircle, Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { callGas, isGasOk } from '../lib/gasClient';

export type UploadEntity = 'COURSES' | 'MODULES' | 'ENROLLMENTS';
type UploadState = 'idle' | 'compressing' | 'uploading' | 'error' | 'done';

interface ImageUploaderProps {
  entity: UploadEntity;
  entityId: string;
  uploadNonce?: string;
  mode: 'image' | 'document';
  label: string;
  helperText: string;
  isPrivate: boolean;
  onSuccess: (result: { file_id: string; file_url: string; payment_status?: string }) => void;
}

const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];
const DOC_MIMES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/zip'
];

async function compressImageToBase64(file: File, maxBytes: number): Promise<{ base64: string; mime: string }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('File gambar tidak dapat diproses.'));
    el.src = dataUrl;
  });

  const maxDim = 1600;
  let { width, height } = img;
  if (width > maxDim || height > maxDim) {
    const ratio = Math.min(maxDim / width, maxDim / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Kanvas kompresi tidak tersedia di browser.');
  ctx.drawImage(img, 0, 0, width, height);

  const outMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
  let quality = 0.86;
  let resultUrl = canvas.toDataURL(outMime, quality);

  while (resultUrl.length * 0.75 > maxBytes && quality > 0.35) {
    quality -= 0.12;
    resultUrl = canvas.toDataURL('image/jpeg', quality);
  }

  const finalMime = resultUrl.startsWith('data:image/png') ? 'image/png' : 'image/jpeg';
  const base64 = resultUrl.split(',')[1] || '';
  return { base64, mime: finalMime };
}

async function readFileToBase64(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const str = String(reader.result || '');
      resolve(str.includes(',') ? str.split(',')[1] : str);
    };
    reader.onerror = () => reject(new Error('Gagal membaca berkas.'));
    reader.readAsDataURL(file);
  });
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  entity,
  entityId,
  uploadNonce,
  mode,
  label,
  helperText,
  isPrivate,
  onSuccess
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [state, setState] = useState<UploadState>('idle');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const allowedMimes = mode === 'image' ? IMAGE_MIMES : DOC_MIMES;
  const maxBytes = mode === 'image' ? 1 * 1024 * 1024 : 10 * 1024 * 1024;
  const acceptAttr =
    mode === 'image'
      ? entity === 'ENROLLMENTS'
        ? 'image/jpeg,image/png'
        : 'image/jpeg,image/png,image/webp'
      : '.pdf,.docx,.pptx,.zip';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setErrorMsg('');
    setState('idle');
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl('');
      return;
    }
    if (mode === 'image' && !allowedMimes.includes(file.type)) {
      setErrorMsg('Format gambar harus JPEG, PNG, atau WebP.');
      return;
    }
    if (mode === 'document' && file.size > maxBytes) {
      setErrorMsg('Ukuran dokumen melebihi batas maksimal 10 MB.');
      return;
    }
    setSelectedFile(file);
    if (mode === 'image') {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl('');
    }
  };

  const executeUpload = async () => {
    if (!selectedFile) return;
    setErrorMsg('');

    try {
      let base64Data = '';
      let finalMime = selectedFile.type || 'application/octet-stream';

      if (mode === 'image') {
        setState('compressing');
        const compressed = await compressImageToBase64(selectedFile, maxBytes);
        base64Data = compressed.base64;
        finalMime = compressed.mime;
      } else {
        setState('uploading');
        base64Data = await readFileToBase64(selectedFile);
      }

      setState('uploading');
      const ticketPayload: Record<string, unknown> = { entity, entityId };
      if (uploadNonce) {
        ticketPayload.uploadNonce = uploadNonce;
      }

      const ticketRes = await callGas<{ ticket: string }>('file.ticket', ticketPayload, {
        includeAuth: !uploadNonce
      });
      if (!isGasOk(ticketRes) || !ticketRes.data?.ticket) {
        setState('error');
        setErrorMsg(ticketRes.message || 'Gagal menerbitkan tiket unggah.');
        return;
      }

      const uploadRes = await callGas<{
        file_id: string;
        file_url: string;
        payment_status?: string;
      }>(
        'file.upload',
        {
          ticket: ticketRes.data.ticket,
          fileName: selectedFile.name,
          mimeType: finalMime,
          base64Data
        },
        { includeAuth: !uploadNonce }
      );

      // Gate W-09: strictly verify status === 'success' && code === 'OK'
      if (uploadRes.status === 'success' && uploadRes.code === 'OK' && uploadRes.data) {
        setState('done');
        onSuccess({
          file_id: uploadRes.data.file_id,
          file_url: uploadRes.data.file_url,
          payment_status: uploadRes.data.payment_status
        });
      } else {
        setState('error');
        setErrorMsg(
          uploadRes.message || 'Unggah berkas gagal. Silakan coba unggah ulang tanpa membuat data baru.'
        );
      }
    } catch (err) {
      setState('error');
      setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses berkas.');
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <label
            htmlFor={`uploader-${entity}-${entityId}`}
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            {label}
          </label>
          <p className="mt-0.5 text-xs text-[var(--text-helper)]">{helperText}</p>
        </div>
        {isPrivate && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
            <ShieldCheck size={14} aria-hidden="true" />
            Drive Privat
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        id={`uploader-${entity}-${entityId}`}
        type="file"
        accept={acceptAttr}
        onChange={handleFileChange}
        disabled={state === 'compressing' || state === 'uploading'}
        className="block w-full cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-base text-[var(--text-secondary)] file:mr-3 file:rounded-md file:border-0 file:bg-[var(--bg-interactive)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[var(--text-primary)] sm:text-sm"
      />

      {previewUrl && (
        <div className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <img
            src={previewUrl}
            alt="Pratinjau berkas terpilih"
            className="max-h-48 w-full object-contain"
          />
        </div>
      )}

      {selectedFile && !previewUrl && (
        <p className="font-mono text-xs text-[var(--text-secondary)]">
          Berkas terpilih: {selectedFile.name} ({Math.max(1, Math.round(selectedFile.size / 1024))} KB)
        </p>
      )}

      {state === 'error' && errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-[var(--danger-soft-bg)] p-3 text-xs font-medium text-[var(--danger-soft-text)]"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <div className="flex-1">
            <p className="font-semibold">Mode Recovery — Unggah Gagal</p>
            <p className="mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {state === 'done' && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg bg-[var(--success-soft-bg)] p-3 text-xs font-semibold text-[var(--success-soft-text)]"
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>Berkas berhasil diunggah dan terverifikasi.</span>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={executeUpload}
          disabled={!selectedFile || state === 'compressing' || state === 'uploading' || state === 'done'}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[var(--accent-solid)] px-4 py-2 text-sm font-semibold text-[var(--accent-text-on-solid)] disabled:opacity-50"
        >
          {state === 'compressing' || state === 'uploading' ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              {state === 'compressing' ? 'Mengompresi...' : 'Mengunggah...'}
            </>
          ) : state === 'error' ? (
            <>
              <RefreshCw size={16} aria-hidden="true" />
              Coba Unggah Ulang
            </>
          ) : (
            <>
              <Upload size={16} aria-hidden="true" />
              Unggah Berkas
            </>
          )}
        </button>
      </div>
    </div>
  );
};
