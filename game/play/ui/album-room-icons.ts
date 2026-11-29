import type { AlbumRoom } from '../content/album/discovery';

/** Fine native linework remains legible at 24px and reveals no undiscovered objects. */
const ICONS: Readonly<Record<AlbumRoom | 'achievements', string>> = {
  'living-room':
    '<path d="M6 10V6h12v4M5 11H3v8h18v-8h-2M6 10v5h12v-5M5 19v2m14-2v2M12 6v9"/><path d="M7.5 17h9" opacity=".5"/>',
  kitchen:
    '<path d="M4 3v5c0 3 6 3 6 0V3M7 3v6m0 2v10M19 3c-4 3-5 8-1 10h2V3h-1Zm1 10v8"/><path d="M15 18h2" opacity=".5"/>',
  bedroom:
    '<path d="M3 5v16m18-10v10M3 17h18M3 10h18v7M6 7h6v3H6zM14 10v7"/><path d="M5 19h14" opacity=".5"/>',
  achievements:
    '<path d="M7 3h10v6a5 5 0 0 1-10 0V3Zm0 2H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4m-5 2v6m-4 1h8"/><path d="m12 5 .7 1.5 1.7.2-1.2 1.2.3 1.6L12 8.7l-1.5.8.3-1.6-1.2-1.2 1.7-.2Z" stroke-width=".8"/>',
  study:
    '<path d="M3 4h5c2 0 4 1 4 3 0-2 2-3 4-3h5v15h-5c-2 0-4 1-4 2-1-1-2-2-4-2H3V4Zm9 3v14"/><path d="M6 8h2m-2 3h3m6-3h3m-3 3h3" opacity=".5"/>',
};

export function roomIcon(room: AlbumRoom | 'achievements') {
  return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false">${ICONS[room]}</svg>`;
}
