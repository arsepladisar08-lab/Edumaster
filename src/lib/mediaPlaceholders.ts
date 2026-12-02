// FILE: src/lib/mediaPlaceholders.ts
// Gate W-10: Placeholder media registry with guaranteed local SVG fallback

export interface PlaceholderMediaAsset {
  type: 'image';
  url: string;
  alt: string;
  source: string;
  isPlaceholder: true;
}

export const MEDIA_PLACEHOLDERS: Record<'heroCover' | 'courseCover', PlaceholderMediaAsset> = {
  heroCover: {
    type: 'image',
    url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
    alt: 'Ilustrasi suasana belajar online (gambar contoh)',
    source: 'Unsplash (Placeholder)',
    isPlaceholder: true
  },
  courseCover: {
    type: 'image',
    url: 'https://images.pexels.com/photos/4145190/pexels-photo-4145190.jpeg?auto=compress&cs=tinysrgb&w=800',
    alt: 'Ilustrasi materi kursus (gambar contoh)',
    source: 'Pexels (Placeholder)',
    isPlaceholder: true
  }
};

export function createSvgFallbackDataUri(label = 'Ilustrasi Kursus'): string {
  const safe = String(label).replace(/[<>&"']/g, '').slice(0, 48);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500"><rect width="800" height="500" fill="#F2EFE9"/><rect x="32" y="32" width="736" height="436" rx="12" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="2"/><text x="400" y="255" text-anchor="middle" font-family="Georgia, serif" font-size="26" fill="#44403C">${safe}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
