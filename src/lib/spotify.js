// Spotify integration for a personal, local app:
//  - Authorization Code + PKCE login (public Client ID only, no secret)
//  - Catalog search + album art via the Web API
//  - Full-track playback via the Web Playback SDK (requires Spotify Premium)
//
// Set VITE_SPOTIFY_CLIENT_ID in .env. Register the redirect URI shown by
// redirectUri() in your Spotify app (for local dev: http://127.0.0.1:5173/).

// Spotify Client ID. A Client ID is public (it is sent in the authorize URL), so
// it is safe to commit. Hardcoded as the single source of truth so a stale build
// env var (e.g. an old VITE_SPOTIFY_CLIENT_ID on the host) can't override it.
const CLIENT_ID = 'c2d390d755af4a82be5f5859ff7f7b27';
// Scopes. `streaming` is required for the Web Playback SDK (the in-browser
// player). The rest allow reading/controlling playback state. NOTE: adding a
// scope means an existing login must reconnect to grant it.
const SCOPES = [
  'streaming',
  'user-read-email',
  'user-read-private',
  'user-read-playback-state',
  'user-modify-playback-state',
  'user-read-currently-playing'
].join(' ');
// Storage key is versioned: bumping it invalidates tokens saved under a previous
// Client ID / scope set, so everyone gets a clean reconnect (new app + the new
// 'streaming' scope) instead of silently falling back to 30s previews.
const TOKEN_KEY = 'vinyl-archive:sp-tokens:v3';
const VERIFIER_KEY = 'vinyl-archive:sp-verifier';

export function spotifyConfigured() { return !!CLIENT_ID; }
export function redirectUri() { return window.location.origin + '/'; }

// ---------- PKCE helpers ----------
function randomString(len) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const a = new Uint8Array(len); crypto.getRandomValues(a);
  return Array.from(a, (x) => chars[x % chars.length]).join('');
}
async function sha256base64url(input) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  let bin = ''; const bytes = new Uint8Array(digest);
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// ---------- token storage ----------
function readTokens() { try { return JSON.parse(localStorage.getItem(TOKEN_KEY)); } catch (e) { return null; } }
function writeTokens(data, keepRefresh) {
  const prev = readTokens();
  const refresh = data.refresh_token || (keepRefresh && prev && prev.refresh) || (prev && prev.refresh) || null;
  const scope = data.scope != null ? data.scope : (prev && prev.scope) || '';
  const t = { access: data.access_token, refresh, scope, expiresAt: Date.now() + (data.expires_in || 3600) * 1000 - 30000 };
  try { localStorage.setItem(TOKEN_KEY, JSON.stringify(t)); } catch (e) { /* noop */ }
  return t;
}
export function isAuthed() { const t = readTokens(); return !!(t && t.access); }
export function grantedScopes() { const t = readTokens(); return (t && t.scope) || ''; }
// Whether the saved login can drive the Web Playback SDK (needs the streaming scope).
export function hasStreaming() { return /(^|\s)streaming(\s|$)/.test(grantedScopes()); }
export function logout() { try { localStorage.removeItem(TOKEN_KEY); } catch (e) { /* noop */ } }

// ---------- auth flow ----------
export async function login() {
  if (!CLIENT_ID) return;
  const verifier = randomString(64);
  try { localStorage.setItem(VERIFIER_KEY, verifier); } catch (e) { /* noop */ }
  const challenge = await sha256base64url(verifier);
  const params = new URLSearchParams({
    client_id: CLIENT_ID, response_type: 'code', redirect_uri: redirectUri(),
    code_challenge_method: 'S256', code_challenge: challenge, scope: SCOPES,
    // Force the consent screen so the 'streaming' scope is actually (re)granted —
    // otherwise Spotify may silently reissue a token with a previously-approved
    // scope set that lacks streaming, and full playback never works.
    show_dialog: 'true'
  });
  window.location.href = 'https://accounts.spotify.com/authorize?' + params.toString();
}

// Call on load: if we came back from Spotify with ?code=, exchange it for tokens.
export async function handleRedirect() {
  const url = new URL(window.location.href);
  const code = url.searchParams.get('code');
  const err = url.searchParams.get('error');
  if (err) { window.history.replaceState({}, '', redirectUri()); return false; }
  if (!code) return false;
  const verifier = localStorage.getItem(VERIFIER_KEY);
  try {
    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: CLIENT_ID, grant_type: 'authorization_code', code,
        redirect_uri: redirectUri(), code_verifier: verifier || ''
      })
    });
    const data = await res.json();
    window.history.replaceState({}, '', redirectUri());
    if (data.access_token) { writeTokens(data); return true; }
  } catch (e) { /* noop */ }
  window.history.replaceState({}, '', redirectUri());
  return false;
}

let refreshing = null;
export async function getToken() {
  const t = readTokens();
  if (!t) return null;
  if (Date.now() < t.expiresAt) return t.access;
  if (!t.refresh) return null;
  if (!refreshing) {
    refreshing = fetch('https://accounts.spotify.com/api/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: CLIENT_ID, grant_type: 'refresh_token', refresh_token: t.refresh })
    }).then((r) => r.json()).then((d) => {
      refreshing = null;
      if (d.access_token) return writeTokens(d, true).access;
      logout(); return null;
    }).catch(() => { refreshing = null; return null; });
  }
  return refreshing;
}

// Diagnostics: last Spotify enrichment outcome (shown in the debug badge).
let lastEnrich = '-';
export function lastEnrichInfo() { return lastEnrich; }

// Global, PERSISTED rate-limit gate. When Spotify returns 429 we stop making ANY
// requests until its Retry-After passes — and remember that across reloads, so a
// page refresh can't re-trigger the penalty (that was keeping 429 alive forever).
const COOLDOWN_KEY = 'vinyl-archive:sp-cooldown:v2';
const BACKOFF_KEY = 'vinyl-archive:sp-backoff:v2';
let cooldownUntil = 0, backoffLevel = 0;
try { cooldownUntil = parseInt(localStorage.getItem(COOLDOWN_KEY) || '0', 10) || 0; } catch (e) { cooldownUntil = 0; }
try { backoffLevel = parseInt(localStorage.getItem(BACKOFF_KEY) || '0', 10) || 0; } catch (e) { backoffLevel = 0; }
export function rateCooldownMs() { return Math.max(0, cooldownUntil - Date.now()); }
export function clearCooldown() { cooldownUntil = 0; backoffLevel = 0; try { localStorage.removeItem(COOLDOWN_KEY); localStorage.removeItem(BACKOFF_KEY); } catch (e) { /* noop */ } }
function setCooldown(retryAfterSec) {
  // Exponential backoff so repeated 429s quickly stop poking the API for long enough
  // that Spotify's rolling limit actually clears: ~30s, 60s, 120s, 240s, 480s, 600s
  // (cap). Honor a larger Retry-After if given. Persisted so reloads don't reset it.
  backoffLevel = Math.min(backoffLevel + 1, 6);
  const base = 30 * Math.pow(2, backoffLevel - 1);
  const sec = Math.min(Math.max(retryAfterSec || 0, base), 600);
  cooldownUntil = Date.now() + sec * 1000;
  try { localStorage.setItem(COOLDOWN_KEY, String(cooldownUntil)); localStorage.setItem(BACKOFF_KEY, String(backoffLevel)); } catch (e) { /* noop */ }
}
function onApiSuccess() {
  if (!backoffLevel && !cooldownUntil) return;
  backoffLevel = 0; cooldownUntil = 0;
  try { localStorage.removeItem(COOLDOWN_KEY); localStorage.removeItem(BACKOFF_KEY); } catch (e) { /* noop */ }
}

async function apiGet(path) {
  // Respect an active cooldown without making a request (and without extending it).
  const cd = rateCooldownMs();
  if (cd > 0) { lastEnrich = 'cooldown(' + Math.ceil(cd / 1000) + 's)'; return null; }
  const token = await getToken();
  if (!token) { lastEnrich = 'no-token'; return null; }
  let res;
  try {
    res = await fetch('https://api.spotify.com/v1' + path, { headers: { Authorization: 'Bearer ' + token } });
  } catch (e) { lastEnrich = 'neterr'; try { console.log('[vinyl] apiGet neterr', path); } catch (e2) { /* */ } return null; }
  if (res.status === 429) {
    const ra = parseInt(res.headers.get('Retry-After') || '30', 10);
    const sec = isNaN(ra) ? 30 : ra;
    setCooldown(sec); // STOP all requests for this long — do not retry
    lastEnrich = 'http429(wait ' + sec + 's)';
    try { console.log('[vinyl] 429 Retry-After', sec, 's — pausing all requests'); } catch (e) { /* */ }
    return null;
  }
  if (!res.ok) { lastEnrich = 'http' + res.status; try { console.log('[vinyl] apiGet', res.status, path); } catch (e) { /* */ } return null; }
  onApiSuccess(); // a good response clears the backoff
  return res.json();
}

// ---------- catalog ----------
function mapTrack(it) {
  if (!it) return null;
  const imgs = (it.album && it.album.images) || [];
  return {
    id: 'sp' + it.id, uri: it.uri,
    t: it.name, ar: (it.artists || []).map((a) => a.name).join(', '),
    d: it.duration_ms ? Math.round(it.duration_ms / 1000) : 30,
    cover: imgs.length ? imgs[0].url : null,
    album: it.album && it.album.name, art: null,
    spEnriched: true, external: true, playable: it.is_playable !== false
  };
}

export async function searchTracks(query, limit = 10) {
  const q = query.trim(); if (!q) return [];
  const data = await apiGet('/search?' + new URLSearchParams({ q, type: 'track', limit: String(limit), market: 'from_token' }));
  const items = (data && data.tracks && data.tracks.items) || [];
  return items.map(mapTrack).filter(Boolean);
}

// Normalize a title/artist for fuzzy comparison.
function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, ' ')          // drop "(feat. …)" etc.
    .replace(/\b(feat|ft|with)\b\.?/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
// Score how well a Spotify track matches the wanted title + artist. Higher = better.
function scoreMatch(it, title, artist) {
  const rt = norm(it.name);
  const ra = norm((it.artists || []).map((a) => a.name).join(' '));
  const nt = norm(title), na = norm(artist);
  let s = 0;
  if (rt === nt) s += 6; else if (rt.startsWith(nt) || nt.startsWith(rt)) s += 4; else if (rt.includes(nt) || nt.includes(rt)) s += 2;
  if (ra === na) s += 6; else if (ra.includes(na) || na.includes(ra)) s += 4;
  if (it.album && it.album.images && it.album.images.length) s += 1; // has artwork
  // Penalize karaoke / tribute / cover versions that pollute common-word searches.
  if (/karaoke|tribute|cover|made famous|originally performed|instrumental/i.test((it.name || '') + ' ' + (it.album ? it.album.name : ''))) s -= 8;
  return s;
}
function pickBest(items, title, artist) {
  let best = null, bestScore = -1e9;
  for (const it of items || []) {
    const sc = scoreMatch(it, title, artist);
    if (sc > bestScore) { bestScore = sc; best = it; }
  }
  // Require at least a partial match; otherwise don't trust it.
  return bestScore >= 4 ? best : null;
}

// Persistent cache of resolved tracks (id -> {uri,cover,album,d}), so a page
// refresh reuses earlier results instead of re-hitting the Spotify API — which is
// what was keeping the rate limit (429) alive across reloads.
const CACHE_KEY = 'vinyl-archive:sp-cache:v2';
let spCache = {};
try { spCache = JSON.parse(localStorage.getItem(CACHE_KEY)) || {}; } catch (e) { spCache = {}; }
let saveT = null;
function saveCache() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(spCache)); } catch (e) { /* noop */ } }, 400); }
function applyCache(song, c) {
  if (c.uri) song.uri = c.uri;
  if (c.cover) song.cover = c.cover;
  if (c.album) song.album = c.album;
  if (c.d) song.d = c.d;
  song.spEnriched = true;
  return song;
}

// Resolve a built-in song (title + artist) to a Spotify track: cover, uri, duration.
// De-duplicated: concurrent calls for the same song share one request.
const spInFlight = new Map();
export function enrichSong(song) {
  if (!song || song.spEnriched) return Promise.resolve(song);
  // Reuse a previously resolved result (survives reloads) — no network call.
  if (song.id && spCache[song.id] && spCache[song.id].uri) { lastEnrich = 'cache'; return Promise.resolve(applyCache(song, spCache[song.id])); }
  const key = song.id || (song.ar + '|' + song.t);
  if (spInFlight.has(key)) return spInFlight.get(key);
  const p = resolveSong(song).finally(() => spInFlight.delete(key));
  spInFlight.set(key, p);
  return p;
}
async function resolveSong(song) {
  const data = await apiGet('/search?' + new URLSearchParams({ q: `${song.ar} ${song.t}`, type: 'track', limit: '12', market: 'from_token' }));
  // data === null means the request itself failed (rate limit / network / auth).
  // Do NOT mark the song enriched in that case, so it retries later instead of
  // being stuck forever with no cover/uri.
  if (data === null) return song;
  const items = (data && data.tracks && data.tracks.items) || [];
  const best = pickBest(items, song.t, song.ar) || items[0];
  if (best) {
    const imgs = (best.album && best.album.images) || [];
    song.uri = best.uri;
    if (imgs.length) song.cover = imgs[0].url; else if (!song.cover) song.cover = null;
    song.album = best.album && best.album.name;
    if (best.duration_ms) song.d = Math.round(best.duration_ms / 1000);
    lastEnrich = 'ok(' + items.length + ')';
    // Cache the result so future reloads don't re-search (avoids the 429 loop).
    if (song.id) { spCache[song.id] = { uri: song.uri, cover: song.cover, album: song.album, d: song.d }; saveCache(); }
  } else {
    lastEnrich = 'nomatch(' + items.length + ')';
  }
  try { console.log('[vinyl] spEnrich', song.ar, '-', song.t, '->', lastEnrich, best && best.uri); } catch (e) { /* */ }
  song.spEnriched = true; // got a definitive response (even if no match)
  return song;
}

export async function enrichMany(songs, chunk = 8) {
  for (let i = 0; i < songs.length; i += chunk) {
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(songs.slice(i, i + chunk).map(enrichSong));
  }
}

// ---------- Spotify Connect (remote control of the user's devices) ----------
async function apiSend(method, path, body) {
  const token = await getToken();
  if (!token) return null;
  try {
    const res = await fetch('https://api.spotify.com/v1' + path, {
      method,
      headers: Object.assign({ Authorization: 'Bearer ' + token }, body ? { 'Content-Type': 'application/json' } : {}),
      body: body ? JSON.stringify(body) : undefined
    });
    return res;
  } catch (e) { return null; }
}

// Devices the account can play on (the Spotify app on the iPad, desktop, etc.).
export async function getDevices() {
  const data = await apiGet('/me/player/devices');
  return (data && data.devices) || [];
}

// Current playback state ({is_playing, progress_ms, item, device}) or null.
export async function getPlayback() {
  const token = await getToken();
  if (!token) return null;
  try {
    const res = await fetch('https://api.spotify.com/v1/me/player', { headers: { Authorization: 'Bearer ' + token } });
    if (res.status === 204 || !res.ok) return null;
    return await res.json();
  } catch (e) { return null; }
}

export function transferTo(deviceId, play) { return apiSend('PUT', '/me/player', { device_ids: [deviceId], play: !!play }); }

export function playUris(uris, deviceId, positionMs = 0) {
  const q = deviceId ? '?' + new URLSearchParams({ device_id: deviceId }) : '';
  return apiSend('PUT', '/me/player/play' + q, { uris, position_ms: positionMs });
}
export function resumePlayback(deviceId) {
  const q = deviceId ? '?' + new URLSearchParams({ device_id: deviceId }) : '';
  return apiSend('PUT', '/me/player/play' + q);
}
export function pausePlayback() { return apiSend('PUT', '/me/player/pause'); }
export function seekTo(ms) { return apiSend('PUT', '/me/player/seek?' + new URLSearchParams({ position_ms: String(Math.max(0, Math.round(ms))) })); }
export function setVolumePercent(v) { return apiSend('PUT', '/me/player/volume?' + new URLSearchParams({ volume_percent: String(Math.max(0, Math.min(100, Math.round(v)))) })); }

// ---------- Web Playback SDK (an in-browser Spotify player) ----------
// This turns the web page itself into a Spotify "device", so full tracks play
// right here with no separate Spotify app. Works in desktop browsers with a
// Premium account; it is NOT supported in iOS/iPadOS Safari.
let sdkLoading = null;
function loadSdk() {
  if (window.Spotify && window.Spotify.Player) return Promise.resolve();
  if (sdkLoading) return sdkLoading;
  sdkLoading = new Promise((resolve, reject) => {
    const prev = window.onSpotifyWebPlaybackSDKReady;
    window.onSpotifyWebPlaybackSDKReady = () => { if (prev) { try { prev(); } catch (e) { /* noop */ } } resolve(); };
    const s = document.createElement('script');
    s.src = 'https://sdk.scdn.co/spotify-player.js';
    s.async = true;
    s.onerror = () => { sdkLoading = null; reject(new Error('Spotify SDK failed to load')); };
    document.head.appendChild(s);
  });
  return sdkLoading;
}

// Create and connect the in-browser player. Resolves with the player instance
// (or null if not logged in). Handlers fire with the device id when it is ready,
// on every state change, and on errors (account_error = not Premium).
export async function initWebPlayback({ name = 'Vinyl Archive', volume = 0.8, onReady, onNotReady, onState, onError } = {}) {
  if (!(await getToken())) return null;
  await loadSdk();
  const player = new window.Spotify.Player({
    name,
    volume,
    getOAuthToken: (cb) => { getToken().then((t) => { if (t) cb(t); }); }
  });
  player.addListener('ready', ({ device_id }) => { if (onReady) onReady(device_id); });
  player.addListener('not_ready', ({ device_id }) => { if (onNotReady) onNotReady(device_id); });
  if (onState) player.addListener('player_state_changed', (st) => onState(st));
  ['initialization_error', 'authentication_error', 'account_error', 'playback_error'].forEach((ev) => {
    player.addListener(ev, (e) => { if (onError) onError(ev, e && e.message); });
  });
  player.connect();
  return player;
}
