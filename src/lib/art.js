// Pure layout/render helpers ported from the design's script block.
import { SONG, FONT, FONTS, SIZE, SIZES } from '../data/library.js';

export const RING_C = 1885;
export const ROW_H = 62;
export const SHELF_GAP = 12;
export const SHELF_CX = 597;

export function thickOf(p) { return Math.max(36, Math.min(110, p.thick || 64)); }

export function shelfLayout(playlists) {
  let x = 0; const lefts = []; const centers = [];
  playlists.forEach((p) => {
    const w = thickOf(p);
    lefts.push(x); centers.push(x + w / 2); x += w + SHELF_GAP;
  });
  return { lefts, centers, width: Math.max(0, x - SHELF_GAP) };
}

// Fallback abstract album art as a CSS background value.
export function artCss(a) {
  if (!a) return '#2C2C2E';
  const k = a[0], c1 = a[1], c2 = a[2], c3 = a[3] || a[2];
  if (k === 'sun') return 'radial-gradient(circle at 50% 60%, ' + c2 + ' 0 22%, transparent 22.6%), linear-gradient(180deg, ' + c1 + ' 0 60%, ' + c3 + ' 60% 100%)';
  if (k === 'blob') return 'radial-gradient(circle at 28% 32%, ' + c2 + ' 0 18%, transparent 46%), radial-gradient(circle at 74% 72%, ' + c3 + ' 0 16%, transparent 44%), ' + c1;
  if (k === 'split') return 'radial-gradient(circle at 68% 34%, ' + c3 + ' 0 13%, transparent 13.6%), linear-gradient(135deg, ' + c1 + ' 0 50%, ' + c2 + ' 50% 100%)';
  if (k === 'orbit') return 'radial-gradient(circle closest-side, ' + c3 + ' 0 14%, transparent 14.5% 34%, ' + c2 + ' 34.5% 37%, transparent 37.5% 58%, ' + c2 + ' 58.5% 61%, transparent 61.5% 82%, ' + c2 + ' 82.5% 85%, transparent 85.5%), ' + c1;
  if (k === 'stripes') return 'repeating-linear-gradient(135deg, ' + c1 + ' 0 12%, ' + c2 + ' 12% 24%, ' + c3 + ' 24% 36%)';
  if (k === 'check') return 'conic-gradient(' + c1 + ' 0 25%, ' + c2 + ' 0 50%, ' + c1 + ' 0 75%, ' + c2 + ' 0) 0 0 / 50% 50%';
  if (k === 'arch') return 'radial-gradient(circle at 72% 26%, ' + c3 + ' 0 9%, transparent 9.6%), radial-gradient(ellipse 34% 52% at 50% 100%, ' + c2 + ' 0 99%, transparent 100%), ' + c1;
  if (k === 'bands') return 'linear-gradient(180deg, ' + c1 + ' 0 34%, ' + c2 + ' 34% 67%, ' + c3 + ' 67% 100%)';
  if (k === 'rings') return 'repeating-radial-gradient(circle at 30% 70%, ' + c1 + ' 0 7%, ' + c2 + ' 7% 14%)';
  return c1;
}

export function lum(hex) {
  const n = parseInt(String(hex).replace('#', ''), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function coverInk(a) { return a && lum(a[1]) > 0.4 ? 'rgba(10,10,10,.8)' : 'rgba(255,255,255,.88)'; }

// Background style for a song's cover: a real album image when we have one,
// otherwise the design's generated gradient.
export function coverBg(song) {
  if (song && song.cover) {
    return {
      backgroundImage: `url("${song.cover}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat'
    };
  }
  return { background: artCss(song ? song.art : null) };
}

// True when a cover image exists (so overlays like the artist label can hide).
export function hasCover(song) { return !!(song && song.cover); }

// Thin glossy bands between tracks, placed by each song's share of running time.
export function gapRings(ids) {
  const durs = ids.map((id) => (SONG[id] ? SONG[id].d : 0));
  const total = durs.reduce((a, b) => a + b, 0) || 1;
  const outer = 96.5, inner = 41.5; let acc = 0; const radii = [];
  for (let i = 0; i < durs.length - 1; i++) { acc += durs[i]; radii.push(outer - (acc / total) * (outer - inner)); }
  radii.sort((a, b) => a - b);
  const stops = ['transparent 0'];
  radii.forEach((r) => {
    stops.push('transparent ' + r.toFixed(2) + '%');
    stops.push('rgba(255,255,255,.1) ' + r.toFixed(2) + '%');
    stops.push('rgba(255,255,255,.1) ' + (r + 0.5).toFixed(2) + '%');
    stops.push('transparent ' + (r + 0.5).toFixed(2) + '%');
  });
  stops.push('transparent 100%');
  return 'radial-gradient(circle closest-side, ' + stops.join(', ') + ')';
}

export function fmt(sec) { sec = Math.max(0, Math.floor(sec || 0)); const s = sec % 60; return Math.floor(sec / 60) + ':' + (s < 10 ? '0' : '') + s; }
export function pad2(n) { return (n < 10 ? '0' : '') + n; }
export function rgba(hex, a) { const n = parseInt(String(hex).replace('#', ''), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
export function totalMin(ids) { let t = 0; ids.forEach((id) => { t += (SONG[id] ? SONG[id].d : 0); }); return Math.max(ids.length ? 1 : 0, Math.round(t / 60)); }

export function spineFs(p, k) {
  const f = FONT[p.font] || FONTS[0], z = SIZE[p.size] || SIZES[1];
  const len = Math.max(1, (p.title || 'Untitled').length);
  return Math.max(11, Math.round(Math.min(z.fs, thickOf(p) * 0.62, 236 / (len * f.cw)) * (k || 1)));
}

export function titleFs(title) {
  const words = String(title || '').split(/\s+/); let lw = 5;
  words.forEach((w) => { if (w.length > lw) lw = w.length; });
  let fs = Math.min(76, Math.floor(496 / (lw * 0.7)));
  if (String(title).length > 26) fs = Math.min(fs, 56);
  return fs;
}
