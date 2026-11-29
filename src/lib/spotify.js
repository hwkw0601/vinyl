// Spotify integration for a personal, local app:
//  - Authorization Code + PKCE login (public Client ID only, no secret)
//  - Catalog search + album art via the Web API
//  - Full-track playback via the Web Playback SDK (requires Spotify Premium)
//
// Set VITE_SPOTIFY_CLIENT_ID in .env. Register the redirect URI shown by
// redirectUri() in your Spotify app (for local dev: http://127.0.0.1:5173/).

const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID || '';
const SCOPES = [
  'streaming',
  'user-read-email',
  'user-read-private',
  'user-modify-playback-state',
  'user-read-playback-state'
].join(' ');
const TOKEN_KEY = 'vinyl-archive:sp-tokens';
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
  const t = { access: data.access_token, refresh, expiresAt: Date.now() + (data.expires_in || 3600) * 1000 - 30000 };
  try { localStorage.setItem(TOKEN_KEY, JSON.stringify(t)); } catch (e) { /* noop */ }
  return t;
}
export function isAuthed() { const t = readTokens(); return !!(t && t.access); }
export function logout() { try { localStorage.removeItem(TOKEN_KEY); } catch (e) { /* noop */ } }

// ---------- auth flow ----------
export async function login() {
  if (!CLIENT_ID) return;
  const verifier = randomString(64);
  try { localStorage.setItem(VERIFIER_KEY, verifier); } catch (e) { /* noop */ }
  const challenge = await sha256base64url(verifier);
  const params = new URLSearchParams({
    client_id: CLIENT_ID, response_type: 'code', redirect_uri: redirectUri(),
    code_challenge_method: 'S256', code_challenge: challenge, scope: SCOPES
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

async function apiGet(path) {
  const token = await getToken();
  if (!token) return null;
  const res = await fetch('https://api.spotify.com/v1' + path, { headers: { Authorization: 'Bearer ' + token } });
  if (!res.ok) return null;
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
    enriched: true, external: true, playable: it.is_playable !== false
  };
}

export async function searchTracks(query, limit = 10) {
  const q = query.trim(); if (!q) return [];
  const data = await apiGet('/search?' + new URLSearchParams({ q, type: 'track', limit: String(limit), market: 'from_token' }));
  const items = (data && data.tracks && data.tracks.items) || [];
  return items.map(mapTrack).filter(Boolean);
}

// Resolve a built-in song (title + artist) to a Spotify track: cover, uri, duration.
export async function enrichSong(song) {
  if (!song || song.enriched) return song;
  const data = await apiGet('/search?' + new URLSearchParams({ q: `${song.ar} ${song.t}`, type: 'track', limit: '5', market: 'from_token' }));
  const best = data && data.tracks && data.tracks.items && data.tracks.items[0];
  if (best) {
    const imgs = (best.album && best.album.images) || [];
    song.uri = best.uri;
    song.cover = imgs.length ? imgs[0].url : song.cover || null;
    song.album = best.album && best.album.name;
    if (best.duration_ms) song.d = Math.round(best.duration_ms / 1000);
  }
  song.enriched = true;
  return song;
}

export async function enrichMany(songs, chunk = 8) {
  for (let i = 0; i < songs.length; i += chunk) {
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(songs.slice(i, i + chunk).map(enrichSong));
  }
}

// ---------- Web Playback SDK ----------
let player = null;
let deviceId = null;
let onStateCb = null;
let onReadyCb = null;
let sdkLoading = false;

export function initPlayer({ onReady, onState } = {}) {
  onReadyCb = onReady; onStateCb = onState;
  if (player) { if (deviceId && onReadyCb) onReadyCb(deviceId); return; }
  if (window.Spotify && window.Spotify.Player) { createPlayer(); return; }
  if (sdkLoading) return;
  sdkLoading = true;
  window.onSpotifyWebPlaybackSDKReady = () => createPlayer();
  const tag = document.createElement('script');
  tag.src = 'https://sdk.scdn.co/spotify-player.js';
  tag.async = true;
  document.body.appendChild(tag);
}

function createPlayer() {
  player = new window.Spotify.Player({
    name: 'Vinyl Archive',
    getOAuthToken: (cb) => { getToken().then((t) => cb(t || '')); },
    volume: 0.7
  });
  player.addListener('ready', ({ device_id }) => { deviceId = device_id; if (onReadyCb) onReadyCb(device_id); });
  player.addListener('not_ready', () => { deviceId = null; });
  player.addListener('player_state_changed', (st) => { if (onStateCb) onStateCb(st); });
  player.addListener('initialization_error', ({ message }) => console.warn('[spotify init]', message));
  player.addListener('authentication_error', ({ message }) => console.warn('[spotify auth]', message));
  player.addListener('account_error', ({ message }) => { if (onStateCb) onStateCb({ accountError: true }); console.warn('[spotify account] Premium required', message); });
  player.connect();
}

export function playerReady() { return !!deviceId; }

export async function playUri(uri, positionMs = 0) {
  const token = await getToken();
  if (!token || !deviceId || !uri) return;
  await fetch('https://api.spotify.com/v1/me/player/play?' + new URLSearchParams({ device_id: deviceId }), {
    method: 'PUT',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ uris: [uri], position_ms: positionMs })
  }).catch(() => {});
}
export function resume() { return player ? player.resume() : Promise.resolve(); }
export function pause() { return player ? player.pause() : Promise.resolve(); }
export function seek(ms) { return player ? player.seek(Math.max(0, Math.round(ms))) : Promise.resolve(); }
export function setVolume(v) { return player ? player.setVolume(Math.max(0, Math.min(1, v))) : Promise.resolve(); }
export function disconnect() { if (player) { try { player.disconnect(); } catch (e) { /* noop */ } } }
