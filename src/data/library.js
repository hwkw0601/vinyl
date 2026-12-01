// Design system tokens + the default library. Playback, album art and search come
// from Spotify at runtime; the `art` gradients are a fallback cover before a track
// resolves on Spotify.

// acc = accent on the black background (text, strokes); btn/btnInk = filled buttons;
// edge = outline so dark spines stay visible on black.
export const COLORS = [
  { id: 'neon', name: 'Neon Green', hex: '#3DFF52', ink: '#0A0A0A', acc: '#3DFF52', btn: '#3DFF52', btnInk: '#0A0A0A', edge: 'none' },
  { id: 'yellow', name: 'Electric Yellow', hex: '#FFE600', ink: '#0A0A0A', acc: '#FFE600', btn: '#FFE600', btnInk: '#0A0A0A', edge: 'none' },
  { id: 'white', name: 'Paper White', hex: '#F4F4F2', ink: '#0A0A0A', acc: '#FFFFFF', btn: '#FFFFFF', btnInk: '#0A0A0A', edge: 'none' },
  { id: 'pink', name: 'Hot Pink', hex: '#FF4FAE', ink: '#0A0A0A', acc: '#FF4FAE', btn: '#FF4FAE', btnInk: '#0A0A0A', edge: 'none' },
  { id: 'orange', name: 'Tangerine', hex: '#FF6A13', ink: '#0A0A0A', acc: '#FF6A13', btn: '#FF6A13', btnInk: '#0A0A0A', edge: 'none' },
  { id: 'red', name: 'Cherry', hex: '#FF2E3E', ink: '#0A0A0A', acc: '#FF3B4A', btn: '#FF2E3E', btnInk: '#0A0A0A', edge: 'none' },
  { id: 'aqua', name: 'Aqua', hex: '#1EE3CF', ink: '#0A0A0A', acc: '#1EE3CF', btn: '#1EE3CF', btnInk: '#0A0A0A', edge: 'none' },
  { id: 'blue', name: 'Electric Blue', hex: '#2F4CFF', ink: '#FFFFFF', acc: '#7D8CFF', btn: '#2F4CFF', btnInk: '#FFFFFF', edge: 'none' },
  { id: 'lilac', name: 'Lilac', hex: '#B9A3FF', ink: '#0A0A0A', acc: '#B9A3FF', btn: '#B9A3FF', btnInk: '#0A0A0A', edge: 'none' },
  { id: 'black', name: 'Jet Black', hex: '#141414', ink: '#F2F2F2', acc: '#FFFFFF', btn: '#FFFFFF', btnInk: '#0A0A0A', edge: 'inset 0 0 0 1px rgba(255,255,255,.22)' }
];
export const COLOR = {};
COLORS.forEach((c) => { COLOR[c.id] = c; });

// Title fonts: free, web-hosted Korean typefaces that also render Latin, so
// playlist titles work in Hangul and English. (Several fonts the user named are
// commercial/not web-available; these are close free equivalents.)
export const FONTS = [
  { id: 'grotesk', name: 'Gothic', css: "'Gothic A1', 'Inter', sans-serif", weight: 800, upper: true, track: '-0.01em', cw: 0.64 },
  { id: 'condensed', name: 'Dohyeon', css: "'Do Hyeon', 'Inter', sans-serif", weight: 400, upper: true, track: '0em', cw: 0.58 },
  { id: 'serif', name: 'Myeongjo', css: "'Noto Serif KR', Georgia, serif", weight: 700, upper: false, track: '-0.01em', cw: 0.62 },
  { id: 'mono', name: 'Mono', css: "'Nanum Gothic Coding', ui-monospace, monospace", weight: 700, upper: true, track: '-0.02em', cw: 0.62 },
  { id: 'heavy', name: 'Heavy', css: "'Black Han Sans', 'Arial Black', sans-serif", weight: 400, upper: true, track: '-0.01em', cw: 0.62 },
  { id: 'display', name: 'Jua', css: "'Jua', sans-serif", weight: 400, upper: false, track: '-0.01em', cw: 0.6 }
];
export const FONT = {};
FONTS.forEach((f) => { FONT[f.id] = f; });

export const SIZES = [
  { id: 'S', name: 'S', label: 'Small', fs: 18 },
  { id: 'M', name: 'M', label: 'Medium', fs: 26 },
  { id: 'L', name: 'L', label: 'Large', fs: 36 }
];
export const SIZE = {};
SIZES.forEach((z) => { SIZE[z.id] = z; });

// The default library. Durations are approximate fallbacks; Spotify provides the
// real cover + duration (and playable track) once connected.
export const SONGS = [
  { id: 's01', t: 'Love.', ar: 'Kendrick Lamar', d: 213, art: ['blob', '#8B1E3F', '#F2C14E', '#E07A5F'] },
  { id: 's02', t: 'White Ferrari', ar: 'Frank Ocean', d: 248, art: ['arch', '#F1EEE6', '#2E6F57', '#F28C9A'] },
  { id: 's03', t: 'About You', ar: 'The 1975', d: 325, art: ['split', '#1A1A2E', '#E94F37', '#F2D1C9'] },
  { id: 's04', t: 'Apocalypse', ar: 'Cigarettes After Sex', d: 290, art: ['rings', '#1A1A1A', '#2E2E2E'] },
  { id: 's05', t: 'ocean eyes', ar: 'Billie Eilish', d: 200, art: ['sun', '#1F3B4D', '#BFE6FF', '#2C5A6E'] }
];
export const SONG = {};
SONGS.forEach((x) => { SONG[x.id] = x; });

export const SEED = [
  { id: 'p1', title: 'to.', creator: 'Hyowon Kwon', desc: '', color: 'red', font: 'condensed', size: 'L', thick: 80, songs: ['s01', 's02', 's03', 's04', 's05'] }
];

export const EMPTY_DRAFT = { title: '', creator: '', passcode: '', desc: '', songs: [], color: 'neon', font: 'condensed', size: 'M', thick: 64 };
