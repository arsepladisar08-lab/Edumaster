// FILE: src/components/DynamicWatermark.tsx
// Anti-Piracy Dynamic Watermark Overlay for Video & WebBook Readers
import React, { useEffect, useState } from 'react';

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

export const DynamicWatermark: React.FC<DynamicWatermarkProps> = ({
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
