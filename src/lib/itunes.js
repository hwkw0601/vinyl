// Music source: the public iTunes Search API.
// No API key, CORS-enabled (Access-Control-Allow-Origin: *), and it returns both
// real album artwork and a ~30s preview stream per track. We use it to give every
// song a real cover + playable audio; the design's abstract gradients stay as a
// fallback whenever a lookup misses or the network is unavailable.

const ENDPOINT = 'https://itunes.apple.com/search';

const searchCache = new Map();   // term -> Promise<results[]>
const enrichInFlight = new Map(); // song.id -> Promise

// Upscale the 100x100 thumbnail URL to a crisp cover.
function bigArt(url, px = 600) {
  if (!url) return null;
  return url.replace(/\/\d+x\d+bb\.(jpg|png)/, `/${px}x${px}bb.$1`);
}

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, ' ')        // drop (feat. ...) etc.
    .replace(/feat\.?|ft\.?|&|\+/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function raw(entry) {
  if (!entry || entry.kind !== 'song') return null;
  return {
    trackId: entry.trackId,
    title: entry.trackName,
    artist: entry.artistName,
    album: entry.collectionName,
    cover: bigArt(entry.artworkUrl100),
    thumb: entry.artworkUrl100,
    preview: entry.previewUrl || null,
    duration: entry.trackTimeMillis ? Math.round(entry.trackTimeMillis / 1000) : null
  };
}

export async function itunesSearch(term, { limit = 10 } = {}) {
  const key = term + '|' + limit;
  if (searchCache.has(key)) return searchCache.get(key);
  const url = `${ENDPOINT}?term=${encodeURIComponent(term)}&entity=song&media=music&limit=${limit}`;
  const p = fetch(url)
    .then((r) => (r.ok ? r.json() : { results: [] }))
    .then((j) => (j.results || []).map(raw).filter(Boolean))
    .catch(() => []);
  searchCache.set(key, p);
  return p;
}

// Score how well an iTunes result matches a known title/artist.
function score(res, title, artist) {
  const rt = norm(res.title), ra = norm(res.artist);
  const nt = norm(title), na = norm(artist);
  let s = 0;
  if (rt === nt) s += 5; else if (rt.includes(nt) || nt.includes(rt)) s += 3;
  if (ra === na) s += 5; else if (ra.includes(na) || na.includes(ra)) s += 3;
  // Prefer a result that actually has a preview we can play.
  if (res.preview) s += 1;
  return s;
}

// Enrich one SONG object in place with a real cover + preview + duration.
// Returns the (possibly updated) song. Safe to call repeatedly.
export function enrichSong(song) {
  if (!song) return Promise.resolve(song);
  if (song.itEnriched) return Promise.resolve(song);
  if (enrichInFlight.has(song.id)) return enrichInFlight.get(song.id);

  const p = itunesSearch(`${song.ar} ${song.t}`, { limit: 6 }).then((results) => {
    let best = null, bestScore = -1;
    for (const r of results) {
      const sc = score(r, song.t, song.ar);
      if (sc > bestScore) { bestScore = sc; best = r; }
    }
    // Require at least a partial title+artist match to accept it.
    if (best && bestScore >= 4) {
      if (!song.cover) song.cover = best.cover; // keep an existing (e.g. Spotify) cover
      song.preview = best.preview;
      if (!song.album) song.album = best.album;
      song.trackId = best.trackId;
      if (best.duration && !song.d) song.d = best.duration;
    }
    song.itEnriched = true;
    return song;
  }).catch(() => { song.itEnriched = true; return song; });

  enrichInFlight.set(song.id, p);
  return p;
}

// Enrich a batch, lightly throttled so we don't fire 45 requests at once.
export async function enrichMany(songs, chunk = 6) {
  for (let i = 0; i < songs.length; i += chunk) {
    await Promise.all(songs.slice(i, i + chunk).map(enrichSong));
  }
}

// Live search for the New Playlist screen. Returns normalized track objects
// that can be added to a draft (shaped like local SONGS: id/t/ar/d + cover/preview).
export async function searchTracks(query, limit = 10) {
  const q = query.trim();
  if (!q) return [];
  const results = await itunesSearch(q, { limit: Math.max(limit, 15) });
  const out = [];
  const seen = new Set();
  for (const r of results) {
    if (!r.trackId || seen.has(r.trackId)) continue;
    seen.add(r.trackId);
    out.push({
      id: 'it' + r.trackId,
      t: r.title,
      ar: r.artist,
      d: r.duration || 30,
      cover: r.cover,
      preview: r.preview,
      album: r.album,
      art: null,           // no gradient fallback needed; real cover present
      itEnriched: true,
      external: true
    });
    if (out.length >= limit) break;
  }
  return out;
}
