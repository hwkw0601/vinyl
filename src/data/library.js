// Design system tokens + demo library, ported from the "Vinyl Archive" design.
// Covers and preview audio are enriched at runtime from the iTunes Search API
// (see src/lib/itunes.js). The abstract `art` gradients remain as a graceful
// fallback whenever a real cover can't be fetched.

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

export const FONTS = [
  { id: 'grotesk', name: 'Grotesk', css: "'Inter Tight', 'Inter', sans-serif", weight: 800, upper: true, track: '-0.03em', cw: 0.64 },
  { id: 'condensed', name: 'Condensed', css: "'Anton', 'Impact', sans-serif", weight: 400, upper: true, track: '0.005em', cw: 0.46 },
  { id: 'serif', name: 'Serif', css: "'Instrument Serif', Georgia, serif", weight: 400, upper: false, track: '-0.01em', cw: 0.44 },
  { id: 'mono', name: 'Mono', css: "'Space Mono', ui-monospace, monospace", weight: 700, upper: true, track: '-0.03em', cw: 0.62 },
  { id: 'heavy', name: 'Heavy', css: "'Archivo Black', 'Arial Black', sans-serif", weight: 400, upper: true, track: '-0.02em', cw: 0.78 },
  { id: 'display', name: 'Display', css: "'Syne', sans-serif", weight: 800, upper: false, track: '-0.02em', cw: 0.62 }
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

// Demo library. Durations are approximate fallbacks; the real preview duration
// replaces them once a track is matched on iTunes. `art` is the fallback cover.
export const SONGS = [
  { id: 's01', t: 'The Less I Know The Better', ar: 'Tame Impala', d: 216, art: ['blob', '#3B1F6B', '#F05A7E', '#FFB13D'] },
  { id: 's02', t: 'Let It Happen', ar: 'Tame Impala', d: 467, art: ['blob', '#3B1F6B', '#F05A7E', '#FFB13D'] },
  { id: 's03', t: 'Borderline', ar: 'Tame Impala', d: 237, art: ['sun', '#E4572E', '#FFE3A3', '#B8431E'] },
  { id: 's04', t: '505', ar: 'Arctic Monkeys', d: 253, art: ['split', '#141414', '#EAE3CF', '#E63946'] },
  { id: 's05', t: 'Do I Wanna Know?', ar: 'Arctic Monkeys', d: 272, art: ['orbit', '#0B0B0B', '#F5F5F5', '#F5F5F5'] },
  { id: 's06', t: 'I Wanna Be Yours', ar: 'Arctic Monkeys', d: 183, art: ['orbit', '#0B0B0B', '#F5F5F5', '#F5F5F5'] },
  { id: 's07', t: 'Pink + White', ar: 'Frank Ocean', d: 184, art: ['arch', '#F1EEE6', '#2E6F57', '#F28C9A'] },
  { id: 's08', t: 'Nights', ar: 'Frank Ocean', d: 307, art: ['arch', '#F1EEE6', '#2E6F57', '#F28C9A'] },
  { id: 's09', t: 'Thinkin Bout You', ar: 'Frank Ocean', d: 200, art: ['check', '#FF7A00', '#FF9E3D'] },
  { id: 's10', t: 'Super Shy', ar: 'NewJeans', d: 154, art: ['blob', '#BFE6FF', '#FFFFFF', '#6FB7FF'] },
  { id: 's11', t: 'Ditto', ar: 'NewJeans', d: 185, art: ['stripes', '#DCE9D5', '#F6F3EA', '#B7CBB0'] },
  { id: 's12', t: 'Hype Boy', ar: 'NewJeans', d: 179, art: ['blob', '#2F6BFF', '#8FD3FF', '#FFFFFF'] },
  { id: 's13', t: 'Magnetic', ar: 'ILLIT', d: 160, art: ['orbit', '#EFE8F8', '#FF7AB8', '#B48CFF'] },
  { id: 's14', t: 'Supernova', ar: 'aespa', d: 178, art: ['orbit', '#0D0D12', '#C8FF3D', '#7A7AFF'] },
  { id: 's15', t: 'Love wins all', ar: 'IU', d: 271, art: ['sun', '#1B2A4A', '#F6E7C1', '#0E1A30'] },
  { id: 's16', t: 'TOMBOY', ar: 'HYUKOH', d: 259, art: ['split', '#2B2B2B', '#D9D2C3', '#C1272D'] },
  { id: 's17', t: 'My Love Mine All Mine', ar: 'Mitski', d: 137, art: ['arch', '#D9CBB0', '#5C4A3A', '#E6D9BF'] },
  { id: 's18', t: 'Nobody', ar: 'Mitski', d: 193, art: ['split', '#F2D1C9', '#E94F37', '#1C1C1C'] },
  { id: 's19', t: 'Juna', ar: 'Clairo', d: 181, art: ['blob', '#6B3A2A', '#E8B07A', '#C45A3A'] },
  { id: 's20', t: 'Glue Song', ar: 'beabadoobee', d: 135, art: ['check', '#FFC7DA', '#FFFFFF'] },
  { id: 's21', t: 'Motion Sickness', ar: 'Phoebe Bridgers', d: 229, art: ['sun', '#1F3B4D', '#F2F2F2', '#2C5A6E'] },
  { id: 's22', t: 'Weird Fishes/Arpeggi', ar: 'Radiohead', d: 318, art: ['stripes', '#E63946', '#F4A261', '#2A9D8F'] },
  { id: 's23', t: 'Nude', ar: 'Radiohead', d: 255, art: ['stripes', '#E63946', '#F4A261', '#2A9D8F'] },
  { id: 's24', t: 'Digital Love', ar: 'Daft Punk', d: 298, art: ['check', '#1A1A1A', '#C9A227'] },
  { id: 's25', t: 'Something About Us', ar: 'Daft Punk', d: 231, art: ['check', '#1A1A1A', '#C9A227'] },
  { id: 's26', t: 'Be Sweet', ar: 'Japanese Breakfast', d: 227, art: ['blob', '#F7C6D0', '#F2545B', '#FFE5B4'] },
  { id: 's27', t: 'Bad Habit', ar: 'Steve Lacy', d: 232, art: ['arch', '#3A6EA5', '#F2C14E', '#E07A5F'] },
  { id: 's28', t: 'Good Days', ar: 'SZA', d: 279, art: ['sun', '#87B6D9', '#FFFFFF', '#2D4E6E'] },
  { id: 's29', t: 'From The Start', ar: 'Laufey', d: 169, art: ['arch', '#F4E1C1', '#C0392B', '#7B9E89'] },
  { id: 's30', t: 'Reptilia', ar: 'The Strokes', d: 221, art: ['stripes', '#E10600', '#111111', '#F5F5F5'] },
  { id: 's31', t: 'Chamber of Reflection', ar: 'Mac DeMarco', d: 231, art: ['bands', '#7FB685', '#F2E6C9', '#D1495B'] },
  { id: 's32', t: 'Show Me How', ar: 'Men I Trust', d: 215, art: ['blob', '#2E4A62', '#F0C987', '#8BA6A9'] },
  { id: 's33', t: 'telepatía', ar: 'Kali Uchis', d: 160, art: ['orbit', '#D7263D', '#FFD6E0', '#7A1C2E'] },
  { id: 's34', t: 'Time (You and I)', ar: 'Khruangbin', d: 255, art: ['rings', '#F28C28', '#F9D56E'] },
  { id: 's35', t: 'Somebody Else', ar: 'The 1975', d: 347, art: ['split', '#FFB7C5', '#FFFFFF', '#1A1A1A'] },
  { id: 's36', t: '360', ar: 'Charli xcx', d: 133, art: ['bands', '#8ACE00', '#9BDB1A', '#7AB800'] },
  { id: 's37', t: 'Apocalypse', ar: 'Cigarettes After Sex', d: 290, art: ['rings', '#1A1A1A', '#2E2E2E'] },
  { id: 's38', t: 'Space Song', ar: 'Beach House', d: 320, art: ['orbit', '#5A0F1C', '#E3A0A8', '#9B1B30'] },
  { id: 's39', t: 'EASY', ar: 'LE SSERAFIM', d: 162, art: ['split', '#F2F2F2', '#111111', '#D4FF00'] },
  { id: 's40', t: 'Kingston', ar: 'Faye Webster', d: 221, art: ['sun', '#9BC4CB', '#FDE8C9', '#5E8C61'] },
  { id: 's41', t: 'No One Noticed', ar: 'The Marías', d: 237, art: ['blob', '#0E2A47', '#C0392B', '#1F6F8B'] },
  { id: 's42', t: 'Glimpse of Us', ar: 'Joji', d: 233, art: ['bands', '#D9D9D9', '#BFBFBF', '#8C8C8C'] },
  { id: 's43', t: 'BIRDS OF A FEATHER', ar: 'Billie Eilish', d: 210, art: ['blob', '#0A2A4A', '#4FA3D9', '#0F4C81'] },
  { id: 's44', t: 'Espresso', ar: 'Sabrina Carpenter', d: 175, art: ['stripes', '#8B5A2B', '#F5E6CC', '#D2A86E'] },
  { id: 's45', t: 'APT.', ar: 'ROSÉ & Bruno Mars', d: 169, art: ['check', '#FF2E88', '#FFB3D1'] }
];
export const SONG = {};
SONGS.forEach((x) => { SONG[x.id] = x; });

export const SEED = [
  { id: 'p2', title: 'Sunday Soft', creator: 'Mina Park', desc: 'Slow coffee, open windows, nowhere to be.', color: 'lilac', font: 'serif', size: 'M', thick: 58, songs: ['s19', 's29', 's40', 's32', 's26', 's07'] },
  { id: 'p3', title: 'SEOUL SUMMER', creator: 'Jae', desc: 'Han river picnics and convenience-store ice cream.', color: 'pink', font: 'heavy', size: 'M', thick: 72, songs: ['s10', 's13', 's14', 's11', 's12', 's39', 's45', 's15'] },
  { id: 'p4', title: 'DEEP FOCUS', creator: 'The Archive', desc: 'Head down, headphones on.', color: 'white', font: 'mono', size: 'S', thick: 46, songs: ['s22', 's23', 's25', 's31', 's34', 's24'] },
  { id: 'p5', title: 'Afterglow', creator: 'Lena R.', desc: 'Golden hour, every hour.', color: 'orange', font: 'display', size: 'M', thick: 64, songs: ['s01', 's02', 's03', 's33', 's27', 's28'] },
  { id: 'p1', title: 'MIDNIGHT DRIVE', creator: 'Noah Kim', desc: 'Windows down, city lights, no destination.', color: 'yellow', font: 'condensed', size: 'L', thick: 88, songs: ['s04', 's05', 's30', 's38', 's37', 's08', 's35', 's24'] },
  { id: 'p6', title: 'BLUE HOUR', creator: 'sol', desc: 'For the walk home after a long day.', color: 'blue', font: 'grotesk', size: 'M', thick: 60, songs: ['s21', 's18', 's17', 's42', 's43', 's35'] },
  { id: 'p7', title: 'GREEN LIGHT', creator: 'DJ Volt', desc: 'Pre-game. Volume up.', color: 'neon', font: 'condensed', size: 'M', thick: 52, songs: ['s36', 's44', 's45', 's27', 's25'] },
  { id: 'p8', title: 'Rainy Window', creator: 'Aya', desc: 'Grey skies, warm socks.', color: 'aqua', font: 'serif', size: 'L', thick: 80, songs: ['s37', 's41', 's43', 's19', 's15'] },
  { id: 'p9', title: 'CHERRY POP', creator: 'Bubblegum Club', desc: 'Sugar rush in three minutes or less.', color: 'red', font: 'heavy', size: 'L', thick: 70, songs: ['s44', 's36', 's14', 's12', 's20'] },
  { id: 'p10', title: 'NIGHT SHIFT', creator: 'graveyard', desc: '2 a.m. and still going.', color: 'black', font: 'mono', size: 'M', thick: 56, songs: ['s22', 's30', 's04', 's34', 's31', 's24'] }
];

export const EMPTY_DRAFT = { title: '', creator: '', desc: '', songs: [], color: 'neon', font: 'condensed', size: 'M', thick: 64 };
