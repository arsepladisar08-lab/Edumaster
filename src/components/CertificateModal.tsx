// FILE: src/components/CertificateModal.tsx
// Printable E-Certificate Modal with unique serial number & verification copy
import React, { useState } from 'react';
import { Award, Check, Copy, Printer, X } from 'lucide-react';

interface CertificateModalProps {
  open: boolean;
  onClose: () => void;
  certificateNumber: string;
  issuedAt?: string;
  studentName: string;
  courseTitle: string;
  instructorName: string;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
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
