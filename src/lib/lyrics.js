// Lyrics from lrclib.net — a free, open, key-less lyrics database that returns
// both plain and time-synced (LRC) lyrics. CORS-enabled for browser use.
const cache = new Map();

function parseLrc(text) {
  if (!text) return null;
  const out = [];
  text.split('\n').forEach((line) => {
    // Each line may carry multiple [mm:ss.xx] stamps.
    const stamps = [...line.matchAll(/\[(\d+):(\d+)(?:[.:](\d+))?\]/g)];
    if (!stamps.length) return;
    const body = line.replace(/\[(\d+):(\d+)(?:[.:](\d+))?\]/g, '').trim();
    stamps.forEach((m) => {
      const t = parseInt(m[1], 10) * 60 + parseInt(m[2], 10) + (m[3] ? parseFloat('0.' + m[3]) : 0);
      out.push({ time: t, text: body });
    });
  });
  out.sort((a, b) => a.time - b.time);
  return out.length ? out : null;
}

function shape(d) {
  if (!d) return { synced: null, plain: null };
  return { synced: parseLrc(d.syncedLyrics), plain: d.plainLyrics || null };
}

export function fetchLyrics(song) {
  if (!song || !song.t) return Promise.resolve({ synced: null, plain: null });
  const key = song.id || (song.ar + ' - ' + song.t);
  if (cache.has(key)) return cache.get(key);

  const p = (async () => {
    try {
      const params = new URLSearchParams({ artist_name: song.ar || '', track_name: song.t || '' });
      if (song.album) params.set('album_name', song.album);
      if (song.d) params.set('duration', String(song.d));
      let res = await fetch('https://lrclib.net/api/get?' + params.toString());
      if (res.ok) return shape(await res.json());
      // Fall back to a looser search.
      res = await fetch('https://lrclib.net/api/search?' + new URLSearchParams({ track_name: song.t || '', artist_name: song.ar || '' }).toString());
      if (res.ok) {
        const arr = await res.json();
        if (Array.isArray(arr) && arr.length) return shape(arr[0]);
      }
      return { synced: null, plain: null };
    } catch (e) {
      return { synced: null, plain: null };
    }
  })();

  cache.set(key, p);
  return p;
}
