import { Component } from 'react';
import {
  COLORS, COLOR, FONTS, FONT, SIZES, SIZE, SONGS, SONG, SEED, EMPTY_DRAFT
} from './data/library.js';
import {
  RING_C, ROW_H, SHELF_CX, thickOf, shelfLayout, artCss, coverInk, coverBg,
  gapRings, fmt, pad2, rgba, totalMin, spineFs, titleFs
} from './lib/art.js';
import {
  spotifyConfigured, isAuthed, login as spLogin, logout as spLogout, handleRedirect,
  getDevices, getPlayback, playUris, resumePlayback, pausePlayback, seekTo,
  setVolumePercent, enrichSong as spEnrich, searchTracks as spSearch,
  initWebPlayback, transferTo, hasStreaming, lastEnrichInfo
} from './lib/spotify.js';
import { enrichSong as itEnrich, searchTracks as itSearch } from './lib/itunes.js';
import { loadState, saveState } from './lib/store.js';
import { fetchLyrics } from './lib/lyrics.js';
import { click as sfxClick } from './lib/sfx.js';
import { cloudEnabled, subscribePlaylists, addPlaylist, setPlaylist, deletePlaylist } from './lib/cloud.js';
import Nav from './components/Nav.jsx';
import TracklistScreen from './components/TracklistScreen.jsx';
import ArchivesScreen from './components/ArchivesScreen.jsx';
import NewPlaylistScreen from './components/NewPlaylistScreen.jsx';
import MobileShell from './components/mobile/MobileShell.jsx';
import DeleteModal from './components/DeleteModal.jsx';
import ConnectSpotify from './components/ConnectSpotify.jsx';

const STAGE_W = 1194;
const STAGE_H = 834;
const MOBILE_MAX = 820; // below this width we render the dedicated phone layout

// Ids of the built-in library; anything else is an iTunes-sourced track we must persist.
const BASE_IDS = new Set(SONGS.map((s) => s.id));

// Register an externally-sourced (iTunes) track so downstream SONG[id] lookups work.
function registerSong(track) { if (track && !SONG[track.id]) SONG[track.id] = track; }
// A fresh copy of the built-in playlists. Every current playlist uses passcode 000000.
const DEFAULT_PASSCODE = '000000';
function seedClones() { return SEED.map((x, i) => Object.assign({}, x, { songs: x.songs.slice(), passcode: DEFAULT_PASSCODE, order: i })); }

export default class App extends Component {
  constructor(props) {
    super(props);
    const p = { startScreen: 'tracklist', rpm: '33', autoplay: true };
    this.props_ = p;

    // Restore from localStorage (the local "database") if present.
    const saved = loadState();
    if (saved && Array.isArray(saved.customSongs)) {
      saved.customSongs.forEach((s) => { if (s && s.id) registerSong(s); });
    }
    // With cloud sync on, the shared library is the source of truth (loaded via a
    // live subscription); locally-saved playlists are ignored. Without cloud, fall
    // back to the last locally-saved playlists.
    const playlists = cloudEnabled()
      ? seedClones()
      : ((saved && Array.isArray(saved.playlists) && saved.playlists.length)
        ? saved.playlists.map((x) => Object.assign({}, x, { songs: (x.songs || []).slice() }))
        : seedClones());
    const prefs = (saved && saved.prefs) || {};
    const curExists = playlists.some((x) => x.id === prefs.currentId);
    const currentId = curExists ? prefs.currentId : (playlists.find((x) => x.id === 'p1') ? 'p1' : playlists[0].id);
    const startIdx = Math.max(0, playlists.findIndex((x) => x.id === currentId));
    const draft = (saved && saved.draft) ? Object.assign({}, EMPTY_DRAFT, saved.draft, { songs: (saved.draft.songs || []).slice() }) : Object.assign({}, EMPTY_DRAFT, { songs: [] });

    this.state = {
      // Always open on Archives ("choose a disc") regardless of the last screen.
      screen: 'archives',
      playlists,
      currentId, trackIdx: Math.max(0, prefs.trackIdx || 0), playing: false, sec: 0,
      repeat: 'off', shuffle: !!prefs.shuffle, sel: -1,
      volume: typeof prefs.volume === 'number' ? prefs.volume : 70,
      lastVolume: typeof prefs.lastVolume === 'number' ? prefs.lastVolume : 70,
      shelfX: shelfLayout(playlists).centers[startIdx], shelfAnim: 'none', shelfDrag: false,
      labelFront: 'a', labelSongA: null, labelSongB: null,
      draft,
      query: '', searchResults: [], searching: false,
      drag: null, noAnim: false,
      scale: 1, rev: 0,
      isMobile: typeof window !== 'undefined' && window.innerWidth < MOBILE_MAX,
      deleteOpen: false, deleteCode: '', deleteError: false,
      authed: spotifyConfigured() && isAuthed(), playerReady: false, premiumError: false, noDevice: false,
      showLyrics: false, lyrics: null, lyricsId: null, lyricsLoading: false
    };
    this.pos = 0; this.angle = 0; this.vel = 0; this.last = 0;
    // Spotify Connect playback state (clock interpolated between device polls).
    this.spDur = 0; this.spBase = 0; this.spBaseT = 0; this.spPaused = true;
    this.currentUri = null; this.deviceHasTrack = false; this._curVol = this.state.volume;
    this.deviceId = null; this.devices = [];

    this.tick = this.tick.bind(this);
    this.onDragMove = this.onDragMove.bind(this);
    this.onDragEnd = this.onDragEnd.bind(this);
    this.onShelfMove = this.onShelfMove.bind(this);
    this.onShelfUp = this.onShelfUp.bind(this);
    this.fit = this.fit.bind(this);
  }

  componentDidMount() {
    this.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    this.fit();
    window.addEventListener('resize', this.fit);

    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);

    // Audio element for the iTunes 30s-preview fallback (used when Spotify is off).
    const audio = new Audio();
    audio.preload = 'auto';
    audio.volume = this.state.volume / 100;
    audio.addEventListener('ended', () => { if (this.mode === 'itunes') this.onEnded(); });
    audio.addEventListener('loadedmetadata', () => this.bump());
    this.audio = audio;
    this.mode = 'none';

    // Separate looping element for the Archives disc preview (always a 30s clip).
    const prev = new Audio();
    prev.preload = 'auto';
    prev.loop = true;
    prev.volume = 0;
    this.prev = prev;

    // Subtle click sound on any button press.
    this._clickHandler = (e) => {
      // Unlock the SDK's audio element on the first user gesture (needed by
      // stricter autoplay policies) so full-track playback can start.
      if (this.spPlayer && this.spPlayer.activateElement && !this._sdkActivated) {
        this._sdkActivated = true;
        try { this.spPlayer.activateElement(); } catch (err) { /* noop */ }
      }
      const t = e.target; if (t && t.closest && t.closest('.btn')) sfxClick();
    };
    window.addEventListener('pointerdown', this._clickHandler, true);

    const first = this.currentTrack();
    this.setState({ labelSongA: first || null });
    this.currentUri = first && first.uri;
    this.loadTrack(first, false);

    // Enrich only the current playlist (not the whole library — that caused a
    // request burst that Spotify rate-limited). Other playlists enrich on select.
    this.enrichList(this.currentPl().songs.map((id) => SONG[id]));

    // Spotify: finish any login redirect, then connect the Web Playback SDK.
    if (spotifyConfigured()) {
      handleRedirect().then(() => {
        if (isAuthed()) this.onAuthed();
        else this.setState({ authed: false });
      });
    }

    if (this.state.screen === 'archives') this.enterArchives();

    // Local-only mode persists to the browser; cloud sync only if configured.
    if (cloudEnabled()) {
      this.unsub = subscribePlaylists(
        (list) => this.ingestCloud(list),
        (err) => { this.cloudError = err; }
      );
    }
  }

  // Once signed in: spin up the in-browser Spotify player (desktop + Premium) so
  // full tracks play right here. Playback state comes from the SDK's own events
  // (onSpotifyState) — we do NOT poll the Web API (that was hammering it into 429).
  onAuthed() {
    this.setState({ authed: true, noDevice: false });
    this.initSpotifyPlayer();
    this.refreshDevices();
    // Re-resolve the current playlist via Spotify now that we're connected.
    this.enrichList(this.currentPl().songs.map((id) => SONG[id]));
  }
  // Drive the clock / play-button / track-end from the SDK's push events — zero
  // API requests. (Replaces the old 1s getPlayback() poll.)
  onSpotifyState(st) {
    if (!st || this.mode !== 'spotify') return;
    const guarded = this._playGuardUntil && performance.now() < this._playGuardUntil;
    this.spDur = (st.duration || 0) / 1000;
    const posSec = (st.position || 0) / 1000;
    // Natural end of a single track: the SDK reports paused at position 0 after it
    // was playing past the start. Advance to the next track.
    if (st.paused && st.position === 0 && this._spWasPlaying && (this._spLastPos || 0) > 1 && !guarded) {
      this._spWasPlaying = false;
      this.onEnded();
      return;
    }
    this._spLastPos = posSec;
    this._spWasPlaying = !st.paused;
    if (guarded) return;
    this.spBase = posSec;
    this.spBaseT = performance.now() / 1000;
    this.spPaused = st.paused;
    // Reflect pause/resume that happened on the device side.
    if (this.state.playing === st.paused) this.setState({ playing: !st.paused });
  }
  // Create the browser-based Spotify player. When it's ready we have a guaranteed
  // device to play on — no "open the Spotify app" needed.
  setSdk(s) { this._sdk = s; try { console.log('[vinyl] sdk:', s); } catch (e) { /* noop */ } this.bump(); }
  initSpotifyPlayer() {
    if (this.spPlayer || this._sdkInit || !spotifyConfigured()) return;
    // The SDK needs the 'streaming' scope. If the saved token doesn't have it,
    // don't even try (it would just error) — prompt a consent-forced reconnect.
    if (!hasStreaming()) { this.setSdk('no streaming scope → reconnect'); this.setState({ needsReconnect: true }); return; }
    this._sdkInit = true; // suppress the "no device" nag while the player loads
    this.setSdk('loading');
    initWebPlayback({
      volume: Math.max(0, Math.min(1, this.state.volume / 100)),
      onReady: (deviceId) => {
        this.sdkDeviceId = deviceId;
        this.deviceId = deviceId;
        try { sessionStorage.removeItem('vinyl:sp-reauth'); } catch (e) { /* noop */ }
        transferTo(deviceId, false); // make our in-browser player the active device
        this.setSdk('ready ' + String(deviceId).slice(0, 6));
        // Re-resolve the current track onto the just-ready Spotify device (even when
        // paused) so the first song isn't stuck on the preview source it was given
        // before the SDK was ready — every track should use the same source.
        this.setState({ playerReady: true, noDevice: false, premiumError: false }, () => {
          const cur = this.currentTrack();
          if (cur && cur.uri && this.mode !== 'spotify') { if (this.audio) this.audio.pause(); this.loadTrack(cur, this.state.playing); }
        });
      },
      onNotReady: () => { this.setSdk('not_ready'); },
      onState: (st) => this.onSpotifyState(st),
      onError: (type, msg) => {
        // account_error = not Premium. authentication_error = the saved token is
        // invalid for the SDK (usually it predates the 'streaming' scope); a token
        // refresh keeps the old scopes, so clear it and drop to a clean logged-out
        // state — one fresh login then grants streaming and full playback works.
        this._sdkInit = false;
        this.setSdk('ERR:' + type + (msg ? ' (' + msg + ')' : ''));
        if (type === 'account_error') this.setState({ premiumError: true });
        else if (type === 'authentication_error') this.resetSpotifyAuth();
      }
    }).then((p) => { if (p) { this.spPlayer = p; } else { this._sdkInit = false; this.setSdk('null (not authed / no token)'); } })
      .catch((e) => { this._sdkInit = false; this.setSdk('load-failed ' + (e && e.message ? e.message : '')); });
  }
  // Re-authorize with Spotify to pick up the 'streaming' scope. Guarded to run at
  // most once per session so it can't loop; if it's already been tried, we just
  // keep the 30s-preview fallback.
  // The saved Spotify session can't drive the SDK (e.g. its token lacks the
  // 'streaming' scope). Clear it and drop to a clean logged-out state so the app
  // stays usable (previews) and ONE fresh login grants streaming. No auto-redirect
  // (that would trap the user), just a visible Connect/Reconnect button.
  resetSpotifyAuth() {
    try { spLogout(); } catch (e) { /* noop */ }
    if (this.spPlayer) { try { this.spPlayer.disconnect(); } catch (e) { /* noop */ } }
    this.spPlayer = null; this._sdkInit = false; this._sdkActivated = false; this.sdkDeviceId = null; this.deviceId = null;
    this.setState({ authed: false, playerReady: false, noDevice: false, needsReconnect: true });
  }
  // Fallback device discovery (e.g. controlling the Spotify app). The in-browser
  // SDK device is preferred when present.
  refreshDevices() {
    getDevices().then((list) => {
      this.devices = list || [];
      const active = (this.sdkDeviceId && this.devices.find((d) => d.id === this.sdkDeviceId)) ||
        this.devices.find((d) => d.is_active) || this.devices[0];
      this.deviceId = this.sdkDeviceId || (active ? active.id : null);
      this.setState({
        playerReady: !!this.deviceId,
        noDevice: this.devices.length === 0 && !this.sdkDeviceId && !this._sdkInit
      });
      // A Spotify device just became available — upgrade current playback from iTunes.
      if (this.deviceId && this.state.playing && this.mode !== 'spotify') {
        const cur = this.currentTrack();
        if (cur && cur.uri) { if (this.audio) this.audio.pause(); this.loadTrack(cur, true); }
        else if (cur && !cur.spEnriched) spEnrich(cur).then((s) => this.onEnriched(s));
      }
    }).catch(() => {});
  }
  // Poll the controlled device's state to drive the clock and detect track end.
  pollState() {
    if (!this.state.authed) return;
    getPlayback().then((st) => {
      if (!st) { if (!this.deviceId) this.refreshDevices(); return; }
      if (st.device && st.device.id) {
        this.deviceId = st.device.id;
        if (!this.state.playerReady) this.setState({ playerReady: true, noDevice: false });
      }
      // Only drive the clock / play-button from the Spotify device while Spotify is
      // the ACTIVE source. If an iTunes preview is playing (a song Spotify couldn't
      // resolve), the idle Spotify device must not flip or lock the play button.
      if (this.mode !== 'spotify') return;
      // While a just-issued play command is still taking effect, don't let a stale
      // snapshot overwrite our position/paused state or flip the play button.
      if (this._playGuardUntil && performance.now() < this._playGuardUntil) return;
      if (st.item && st.item.duration_ms) this.spDur = st.item.duration_ms / 1000;
      this.spBase = (st.progress_ms || 0) / 1000;
      this.spBaseT = performance.now() / 1000;
      this.spPaused = !st.is_playing;
      if (!st.is_playing && this._nearEnd && !this._ended) { this._ended = true; this._nearEnd = false; this.onEnded(); return; }
      if (this.state.playing === !st.is_playing) this.setState({ playing: !!st.is_playing });
    }).catch(() => {});
  }

  // Ingest the live shared library. The first time the collection is empty we seed
  // it with the built-in defaults so every playlist lives in the cloud (and is
  // therefore deletable + synced). Song entries may be plain ids (built-in tracks,
  // resolved everywhere) or full objects (iTunes tracks, registered on ingest).
  ingestCloud(list) {
    if (!list.length) { this.seedCloud(); return; } // keep showing local seeds until the write lands
    const cloud = list.map((doc) => {
      const songs = [];
      (doc.songs || []).forEach((s) => {
        // Only keep songs we can actually resolve, so stale/foreign ids can't crash render.
        if (typeof s === 'string') { if (SONG[s]) songs.push(s); }
        else if (s && s.id) { registerSong(s); songs.push(s.id); }
      });
      return {
        id: doc._docId,
        title: doc.title || 'Untitled', creator: doc.creator || '', desc: doc.desc || '',
        color: doc.color || 'neon', font: doc.font || 'condensed', size: doc.size || 'M',
        thick: doc.thick || 64, passcode: doc.passcode || DEFAULT_PASSCODE, shared: true, songs
      };
    });
    const curExists = cloud.some((p) => p.id === this.state.currentId);
    this.setState(Object.assign({ playlists: cloud }, curExists ? {} : (cloud[0] ? { currentId: cloud[0].id, trackIdx: 0 } : {})));
  }

  // Write the built-in defaults into Firestore once, at fixed ids (idempotent).
  seedCloud() {
    if (this._seeded || !cloudEnabled()) return;
    this._seeded = true;
    SEED.forEach((p, i) => {
      setPlaylist(p.id, {
        title: p.title, creator: p.creator || '', desc: p.desc || '',
        color: p.color, font: p.font, size: p.size, thick: p.thick,
        passcode: DEFAULT_PASSCODE, order: i, songs: p.songs.slice()
      }).catch(() => { this._seeded = false; });
    });
  }

  componentDidUpdate(prevProps, prev) {
    const s = this.state;
    if (prev.playlists !== s.playlists || prev.draft !== s.draft ||
        prev.volume !== s.volume || prev.lastVolume !== s.lastVolume ||
        prev.repeat !== s.repeat || prev.shuffle !== s.shuffle ||
        prev.currentId !== s.currentId || prev.trackIdx !== s.trackIdx ||
        prev.screen !== s.screen) {
      this.schedulePersist();
    }
    // Archives disc preview: play the selected disc's first song (looping),
    // fading between selections. Stops when leaving Archives.
    if (s.screen === 'archives') {
      if (prev.sel !== s.sel || prev.screen !== 'archives') {
        if (s.sel >= 0) this.previewDisc(s.playlists[s.sel]);
        else this.stopPreview();
      }
    } else if (prev.screen === 'archives') {
      this.stopPreview();
    }
  }

  componentWillUnmount() {
    cancelAnimationFrame(this.raf);
    clearInterval(this.pollT);
    [this.playT, this.selT, this.wheelT, this.searchT, this._persistT, this._fadeT].forEach((t) => clearTimeout(t));
    this.persist();
    window.removeEventListener('resize', this.fit);
    window.removeEventListener('pointermove', this.onDragMove);
    window.removeEventListener('pointerup', this.onDragEnd);
    window.removeEventListener('pointercancel', this.onDragEnd);
    window.removeEventListener('pointermove', this.onShelfMove);
    window.removeEventListener('pointerup', this.onShelfUp);
    window.removeEventListener('pointercancel', this.onShelfUp);
    if (this.audio) { try { this.audio.pause(); this.audio.removeAttribute('src'); } catch (e) { /* noop */ } }
    clearInterval(this._prevFade);
    if (this.prev) { try { this.prev.pause(); this.prev.removeAttribute('src'); } catch (e) { /* noop */ } }
    if (this._clickHandler) window.removeEventListener('pointerdown', this._clickHandler, true);
    if (this.spPlayer) { try { this.spPlayer.disconnect(); } catch (e) { /* noop */ } }
    if (this.unsub) this.unsub();
  }

  bump() { this.setState((s) => ({ rev: s.rev + 1 })); }

  fit() {
    const w = window.innerWidth, h = window.innerHeight;
    const scale = Math.min(w / STAGE_W, h / STAGE_H);
    this.setState({ scale, isMobile: w < MOBILE_MAX });
  }

  // ---------- local persistence ----------
  collectCustomSongs() {
    const ids = new Set();
    this.state.playlists.forEach((p) => (p.songs || []).forEach((id) => ids.add(id)));
    (this.state.draft.songs || []).forEach((id) => ids.add(id));
    const out = [];
    ids.forEach((id) => { const s = SONG[id]; if (s && !BASE_IDS.has(id)) out.push(s); });
    return out;
  }
  persist() {
    const s = this.state;
    // With cloud sync on, playlists live in the shared database, not localStorage;
    // only the personal draft + preferences are kept on-device.
    saveState({
      playlists: cloudEnabled() ? undefined : s.playlists,
      draft: s.draft,
      customSongs: this.collectCustomSongs(),
      prefs: {
        volume: s.volume, lastVolume: s.lastVolume,
        repeat: s.repeat, shuffle: s.shuffle,
        currentId: s.currentId, trackIdx: s.trackIdx, screen: s.screen
      }
    });
  }
  schedulePersist() {
    clearTimeout(this._persistT);
    this._persistT = setTimeout(() => this.persist(), 350);
  }

  // ---------- music source: Spotify when connected, else iTunes 30s previews ----------
  // Use isAuthed() (token presence, synchronous) rather than this.state.authed,
  // which lags a tick behind setState — otherwise enrichment right after login
  // runs against iTunes instead of Spotify and tracks never get their uri.
  srcEnrich(song) { return isAuthed() ? spEnrich(song) : itEnrich(song); }
  srcEnriched(song) { return isAuthed() ? !!(song && song.spEnriched) : !!(song && song.itEnriched); }
  // Can this track play in full via Spotify right now?
  usingSpotify(song) { return !!(this.state.authed && this.state.playerReady && this.deviceId && song && song.uri); }
  // The active playback volume setter (per source).
  setVol(pct) { this._curVol = pct; if (this.mode === 'spotify') setVolumePercent(pct); else if (this.audio) { try { this.audio.volume = Math.max(0, Math.min(1, pct / 100)); } catch (e) { /* noop */ } } }

  // Enrich in small batches (not all at once) so we don't trip Spotify's rate
  // limit, then retry a couple of times for any that failed (so a transient 429
  // doesn't leave songs permanently without a cover/uri).
  enrichList(songs, pass) {
    const pending = (songs || []).filter((song) => song && !this.srcEnriched(song));
    if (!pending.length) return;
    // Resolve the current track first so playback can start quickly.
    const cur = this.currentTrack();
    if (cur) pending.sort((a, b) => (a.id === cur.id ? -1 : b.id === cur.id ? 1 : 0));
    const chunk = 2; // gentle: Spotify rate-limits bursts hard
    const step = (i) => {
      const slice = pending.slice(i, i + chunk);
      if (!slice.length) {
        if ((pass || 0) < 1) {
          const left = pending.filter((s) => !this.srcEnriched(s));
          if (left.length) setTimeout(() => this.enrichList(left, (pass || 0) + 1), 3000);
        }
        return;
      }
      Promise.all(slice.map((song) => this.srcEnrich(song).then((s) => this.onEnriched(s)).catch(() => {})))
        .then(() => setTimeout(() => step(i + chunk), 450));
    };
    step(0);
  }
  onEnriched(song) {
    if (!song) return;
    const cur = this.currentTrack();
    if (cur && cur.id === song.id) {
      this.currentUri = song.uri || this.currentUri;
      // Keep the current track on the best available source as soon as it resolves,
      // even while paused, so it matches every other track (not stuck on a preview
      // because it was set up before Spotify was ready).
      if (this.usingSpotify(song) && this.mode !== 'spotify') this.loadTrack(song, this.state.playing);
      else if (this.state.playing && this.mode === 'none' && song.preview) this.loadTrack(song, true);
    }
    this.bump();
  }

  // ---------- playback (Spotify Connect, or iTunes <audio> fallback) ----------
  loadTrack(song, autoplay) {
    const prevMode = this.mode;
    this.pos = 0; this.spBase = 0; this.spBaseT = performance.now() / 1000;
    this._ended = false; this._nearEnd = false;
    this.currentUri = song && song.uri;
    this.deviceHasTrack = false;
    // Stop the source we're leaving so two tracks never overlap.
    if (prevMode === 'spotify' && !this.usingSpotify(song)) { pausePlayback(); this.spPaused = true; }
    if (prevMode === 'itunes' && this.audio && !(song && song.preview && !this.usingSpotify(song))) { this.audio.pause(); }

    if (this.usingSpotify(song)) {
      this.mode = 'spotify'; this.spDur = song ? song.d : 0; this.spPaused = !autoplay;
      // Play THIS song directly (don't route through applyPlay, which reads the
      // not-yet-updated current track and would play the previous song).
      if (autoplay) {
        this.deviceHasTrack = true;
        this.setVol(this.state.volume);
        playUris([song.uri], this.deviceId, 0);
        this.spPaused = false; this.spBaseT = performance.now() / 1000;
        this._playGuardUntil = performance.now() + 2500; // ignore stale poll state while it loads
      }
    } else if (song && song.preview) {
      this.mode = 'itunes'; this.spDur = 30; this.spPaused = !autoplay;
      if (this.audio) {
        if (this.audio.src !== song.preview) this.audio.src = song.preview;
        try { this.audio.currentTime = 0; } catch (e) { /* noop */ }
        this.setVol(this.state.volume);
        if (autoplay) this.playItunes();
      }
    } else {
      this.mode = 'none'; this.spDur = song ? song.d : 0; this.spPaused = true;
      if (this.audio) this.audio.removeAttribute('src');
    }
  }
  playItunes() {
    if (!this.audio || !this.audio.src) return;
    const p = this.audio.play();
    if (p && p.catch) p.catch((err) => {
      // AbortError = play() was interrupted by switching tracks fast; ignore it.
      // Only a blocked autoplay (NotAllowedError) should drop back to paused.
      if (err && err.name === 'NotAllowedError' && this.state.playing) this.setState({ playing: false });
    });
  }
  applyPlay(play) {
    if (this.mode === 'spotify') {
      const song = this.currentTrack();
      if (!play) { pausePlayback(); this.spPaused = true; return; }
      if (!this.usingSpotify(song)) { if (this.state.playing) this.setState({ playing: false }); return; }
      if (!this.deviceHasTrack) { this.deviceHasTrack = true; playUris([song.uri], this.deviceId, 0); }
      else resumePlayback(this.deviceId);
      this.spPaused = false; this.spBaseT = performance.now() / 1000;
    } else if (this.mode === 'itunes') {
      if (play) this.playItunes(); else if (this.audio) this.audio.pause();
    } else if (play && this.state.playing) {
      this.setState({ playing: false });
    }
  }
  pauseActive() { if (this.mode === 'spotify') { pausePlayback(); this.spPaused = true; } else if (this.audio) this.audio.pause(); }
  setPlaying(play) {
    this.setState({ playing: play });
    this.applyPlay(play);
    if (play) this.setVol(this.state.volume);
  }

  // ---------- Archives disc preview (looping 30s clip with fade in/out) ----------
  previewDisc(pl) {
    if (!pl || !this.prev) return;
    const first = SONG[pl.songs[0]];
    if (!first) { this.stopPreview(); return; }
    this._previewId = pl.id;
    const start = () => {
      if (this._previewId !== pl.id || this.state.screen !== 'archives') return;
      if (!first.preview) return; // no clip available (e.g. not on iTunes)
      this.crossfadePreview(first.preview);
    };
    if (first.preview) start();
    else itEnrich(first).then(() => { this.onEnriched(first); start(); });
  }
  previewRamp(target, step, done) {
    const a = this.prev; if (!a) return;
    clearInterval(this._prevFade);
    this._prevFade = setInterval(() => {
      let v = a.volume + step;
      if ((step > 0 && v >= target) || (step < 0 && v <= target)) { v = target; clearInterval(this._prevFade); if (done) done(); }
      try { a.volume = Math.max(0, Math.min(1, v)); } catch (e) { /* noop */ }
    }, 40);
  }
  crossfadePreview(src) {
    const a = this.prev; if (!a) return;
    const vol = this.state.volume / 100;
    const switchIn = () => {
      try { a.src = src; a.currentTime = 0; a.volume = 0; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* noop */ }
      this.previewRamp(vol, 0.08);
    };
    if (a.src && !a.paused) this.previewRamp(0, -0.12, switchIn);
    else switchIn();
  }
  stopPreview() {
    this._previewId = null;
    const a = this.prev; if (!a) return;
    this.previewRamp(0, -0.14, () => { try { a.pause(); } catch (e) { /* noop */ } });
  }

  // Volume fade: smooth rAF for <audio>, stepped REST calls for Spotify Connect.
  fadeAudio(toPercent, ms, done) {
    clearTimeout(this._fadeT); cancelAnimationFrame(this._fadeRaf);
    const from = this._curVol != null ? this._curVol : this.state.volume;
    if (this.mode === 'itunes' && this.audio) {
      const start = performance.now();
      const stepA = (t) => {
        const k = ms <= 0 ? 1 : Math.min(1, (t - start) / ms);
        const v = Math.max(0, Math.min(100, from + (toPercent - from) * k));
        this._curVol = v; try { this.audio.volume = v / 100; } catch (e) { /* noop */ }
        if (k < 1) this._fadeRaf = requestAnimationFrame(stepA); else if (done) done();
      };
      this._fadeRaf = requestAnimationFrame(stepA); return;
    }
    const steps = 6; const dv = (toPercent - from) / steps; let i = 0;
    const stepB = () => {
      i++; const v = Math.max(0, Math.min(100, from + dv * i));
      this._curVol = v; setVolumePercent(v);
      if (i < steps) this._fadeT = setTimeout(stepB, ms / steps); else if (done) done();
    };
    this._fadeT = setTimeout(stepB, ms / steps);
  }
  fadeInAndPlay() {
    const tr = this.currentTrack();
    if (!tr) return;
    this.setState({ playing: true });
    if (this.mode === 'none') return; // nothing playable yet; onEnriched will start it
    this._curVol = 0; this.setVol(0);
    this.applyPlay(true);
    this.fadeAudio(this.state.volume, 650);
  }
  fadeOutAndPause() {
    this._wasPlaying = this.state.playing;
    this.setState({ playing: false });
    const playing = (this.mode === 'spotify' && !this.spPaused) || (this.mode === 'itunes' && this.audio && !this.audio.paused);
    if (playing) {
      this.fadeAudio(0, 650, () => { this.pauseActive(); this.setVol(this.state.volume); });
    } else {
      this.pauseActive();
    }
  }

  currentPl() {
    const s = this.state;
    for (let i = 0; i < s.playlists.length; i++) if (s.playlists[i].id === s.currentId) return s.playlists[i];
    return s.playlists[0];
  }
  currentTrack() {
    const pl = this.currentPl();
    return SONG[pl.songs[Math.min(this.state.trackIdx, pl.songs.length - 1)]];
  }
  effDur() {
    const tr = this.currentTrack();
    if (this.mode === 'spotify' && this.spDur) return this.spDur;
    if (this.mode === 'itunes' && this.audio && isFinite(this.audio.duration) && this.audio.duration) return this.audio.duration;
    return tr ? tr.d : 0;
  }

  tick(t) {
    const dt = Math.min(0.05, Math.max(0, (t - this.last) / 1000));
    this.last = t;
    const s = this.state;
    const rpm = Number(this.props_.rpm || 33);
    const target = (s.playing && !this.reduce) ? rpm * 6 : 0;
    this.vel += (target - this.vel) * Math.min(1, dt * (s.playing ? 1.5 : 2.4));
    if (Math.abs(this.vel) > 0.02) {
      this.angle = (this.angle + this.vel * dt) % 360;
      if (this.discEl) this.discEl.style.transform = 'rotate(' + this.angle.toFixed(2) + 'deg)';
    }

    const tr = this.currentTrack();
    const dur = this.effDur();
    if (this.mode === 'spotify' && this.usingSpotify(tr)) {
      if (!this.spPaused) {
        this.pos = Math.min(dur || this.pos, this.spBase + (performance.now() / 1000 - this.spBaseT));
        if (dur && this.pos >= dur - 1.2) this._nearEnd = true;
      } else {
        this.pos = this.spBase;
      }
    } else if (this.mode === 'itunes' && this.audio) {
      const ac = this.audio.currentTime || 0;
      // Just after a manual seek the <audio> element keeps reporting the old
      // position until the seek completes; trust our target until it catches up
      // so the ring/bar don't snap backward.
      if (this._seekUntil && performance.now() < this._seekUntil && Math.abs(ac - this.pos) > 0.4) {
        /* keep this.pos (the seeked target) */
      } else {
        this.pos = ac;
        this._seekUntil = 0;
      }
    }

    const frac = dur ? Math.min(1, this.pos / dur) : 0;
    if (this.ringEl) this.ringEl.style.strokeDashoffset = (RING_C * (1 - frac)).toFixed(1);
    if (this.knobEl) this.knobEl.style.transform = 'rotate(' + (frac * 360).toFixed(2) + 'deg)';
    if (this.barEl) this.barEl.style.transform = 'scaleX(' + frac.toFixed(4) + ')';
    if (this.seekEl && !this.seeking) this.seekEl.value = String(Math.round(frac * 1000));
    const sec = Math.floor(this.pos);
    if (sec !== this.state.sec) this.setState({ sec });
    this.raf = requestAnimationFrame(this.tick);
  }

  setTrack(idx, extra) {
    const pl = extra && extra.currentId ? this.state.playlists.filter((p) => p.id === extra.currentId)[0] : this.currentPl();
    const song = SONG[pl.songs[idx]];
    const front = this.state.labelFront === 'a' ? 'b' : 'a';
    const patch = { trackIdx: idx, sec: 0, labelFront: front };
    patch[front === 'a' ? 'labelSongA' : 'labelSongB'] = song || null;
    const willPlay = extra && 'playing' in extra ? extra.playing : this.state.playing;
    this.loadTrack(song, willPlay);
    if (song && !this.srcEnriched(song)) this.srcEnrich(song).then((s) => this.onEnriched(s));
    this.setState(Object.assign(patch, extra || {}));
    if (this.state.showLyrics) this.loadLyrics(song);
  }

  // ---------- lyrics (lrclib.net) ----------
  loadLyrics(song) {
    if (!song) { this.setState({ lyrics: null, lyricsId: null, lyricsLoading: false }); return; }
    if (this.state.lyricsId === song.id && this.state.lyrics) return;
    this.setState({ lyricsId: song.id, lyrics: null, lyricsLoading: true });
    const want = song.id;
    const ask = () => fetchLyrics(song).then((res) => {
      if (this.state.lyricsId !== want) return;
      this.setState({ lyrics: res, lyricsLoading: false });
    });
    // Resolve the track on the active source first (for album/duration matching).
    if (this.srcEnriched(song)) ask();
    else this.srcEnrich(song).then(() => { this.onEnriched(song); ask(); });
  }

  onEnded() {
    const s = this.state, n = this.currentPl().songs.length;
    if (s.repeat === 'one') {
      this.pos = 0; this.spBase = 0; this.spBaseT = performance.now() / 1000; this._ended = false; this._nearEnd = false;
      if (this.mode === 'spotify' && this.usingSpotify(this.currentTrack())) { playUris([this.currentUri], this.deviceId, 0); this.spPaused = false; }
      else if (this.mode === 'itunes' && this.audio) { try { this.audio.currentTime = 0; } catch (e) { /* noop */ } this.playItunes(); }
      return;
    }
    let nx;
    if (s.shuffle && n > 1) { do { nx = Math.floor(Math.random() * n); } while (nx === s.trackIdx); }
    else nx = s.trackIdx + 1;
    if (nx >= n) {
      if (s.repeat === 'all') nx = 0;
      else { this.setTrack(0, { playing: false }); return; }
    }
    this.setTrack(nx, { playing: true });
  }

  nextTrack() {
    const s = this.state, n = this.currentPl().songs.length; let i;
    if (s.shuffle && n > 1) { do { i = Math.floor(Math.random() * n); } while (i === s.trackIdx); }
    else i = (s.trackIdx + 1) % n;
    this.setTrack(i);
  }
  prevTrack() {
    if (this.pos > 3) {
      this.pos = 0; this.spBase = 0; this.spBaseT = performance.now() / 1000;
      if (this.mode === 'spotify' && this.usingSpotify(this.currentTrack())) seekTo(0);
      else if (this.mode === 'itunes' && this.audio) { try { this.audio.currentTime = 0; } catch (e) { /* noop */ } }
      this.setState({ sec: 0 }); return;
    }
    const n = this.currentPl().songs.length;
    this.setTrack((this.state.trackIdx - 1 + n) % n);
  }
  playTrack(i) {
    if (i === this.state.trackIdx) {
      const cur = this.currentTrack();
      // Starting the current song: if it could play in full via Spotify but is on a
      // stale preview/none mode (set before Spotify was ready), re-resolve it so it
      // isn't stuck as a 30s preview. Otherwise just toggle play/pause (no restart).
      if (!this.state.playing && this.usingSpotify(cur) && this.mode !== 'spotify') this.setTrack(i, { playing: true });
      else this.setPlaying(!this.state.playing);
    } else {
      this.setTrack(i, { playing: true });
    }
  }

  go(screen) {
    if (screen === this.state.screen) return;
    const leavingTracklist = this.state.screen === 'tracklist' && screen !== 'tracklist';
    const enteringTracklist = screen === 'tracklist';
    this.setState({ screen, query: '' });
    if (screen === 'archives') this.enterArchives();
    // Leaving the tracklist fades the song out; returning fades it back in.
    if (leavingTracklist) this.fadeOutAndPause();
    else if (enteringTracklist && this._wasPlaying !== false) this.fadeInAndPlay();
  }

  // ---------- Archives shelf carousel ----------
  enterArchives(idx, playlists) {
    const s = this.state;
    playlists = playlists || s.playlists;
    if (idx == null) idx = Math.max(0, playlists.findIndex((p) => p.id === s.currentId));
    const c = shelfLayout(playlists).centers;
    clearTimeout(this.selT); clearTimeout(this.wheelT);
    this.setState({ shelfX: c[idx] || 0, shelfAnim: 'none', shelfDrag: false, sel: -1 });
    this.selectLater(idx, 900);
  }
  selectLater(i, ms) { clearTimeout(this.selT); this.selT = setTimeout(() => this.setState({ sel: i }), ms); }
  nearest(x) {
    const c = shelfLayout(this.state.playlists).centers; let best = 0, bd = 1e9;
    for (let i = 0; i < c.length; i++) { const d = Math.abs(c[i] - x); if (d < bd) { bd = d; best = i; } }
    return best;
  }
  snapTo(i) {
    const c = shelfLayout(this.state.playlists).centers;
    i = Math.max(0, Math.min(c.length - 1, i));
    clearTimeout(this.wheelT);
    if (i === this.state.sel && Math.abs(this.state.shelfX - c[i]) < 1) return;
    this.setState({ shelfX: c[i], shelfAnim: 'snap', shelfDrag: false, sel: -1 });
    this.selectLater(i, 600);
  }
  stepShelf(dir) {
    const s = this.state;
    const cur = s.sel >= 0 ? s.sel : this.nearest(s.shelfX);
    this.snapTo(cur + dir);
  }
  shelfDown(e) {
    if (e.button != null && e.button !== 0) return;
    const t = e.currentTarget, r = t.getBoundingClientRect();
    this.shScale = t.offsetWidth ? r.width / t.offsetWidth : 1;
    this.shX0 = e.clientX;
    this.shStart = this.state.shelfX;
    this.shMoved = false;
    this.shDown = true;
    this.shSamples = [{ x: e.clientX, t: performance.now() }];
    window.addEventListener('pointermove', this.onShelfMove);
    window.addEventListener('pointerup', this.onShelfUp);
    window.addEventListener('pointercancel', this.onShelfUp);
  }
  onShelfMove(e) {
    if (!this.shDown) return;
    const dx = (e.clientX - this.shX0) / (this.shScale || 1);
    if (!this.shMoved && Math.abs(dx) < 6) return;
    if (!this.shMoved) { this.shMoved = true; clearTimeout(this.selT); clearTimeout(this.wheelT); }
    const c = shelfLayout(this.state.playlists).centers, min = c[0], max = c[c.length - 1];
    let x = this.shStart - dx;
    if (x < min) x = min - (min - x) * 0.35;
    if (x > max) x = max + (x - max) * 0.35;
    this.shSamples.push({ x: e.clientX, t: performance.now() });
    if (this.shSamples.length > 6) this.shSamples.shift();
    this.setState({ shelfX: x, shelfAnim: 'none', shelfDrag: true, sel: -1 });
  }
  onShelfUp() {
    window.removeEventListener('pointermove', this.onShelfMove);
    window.removeEventListener('pointerup', this.onShelfUp);
    window.removeEventListener('pointercancel', this.onShelfUp);
    this.shDown = false;
    if (!this.shMoved) return;
    const smp = this.shSamples || []; let v = 0;
    if (smp.length > 1) {
      const a = smp[0], b = smp[smp.length - 1];
      v = (b.x - a.x) / Math.max(1, b.t - a.t) / (this.shScale || 1);
    }
    this.snapTo(this.nearest(this.state.shelfX - v * 220));
  }
  onShelfWheel(e) {
    let d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!d) return;
    if (e.deltaMode === 1) d *= 32;
    const c = shelfLayout(this.state.playlists).centers;
    const x = Math.max(c[0] - 40, Math.min(c[c.length - 1] + 40, this.state.shelfX + d));
    clearTimeout(this.selT); clearTimeout(this.wheelT);
    this.setState({ shelfX: x, shelfAnim: 'wheel', sel: -1 });
    this.wheelT = setTimeout(() => this.snapTo(this.nearest(this.state.shelfX)), 160);
  }
  tapShelf(i) {
    if (this.shMoved) { this.shMoved = false; return; }
    if (this.state.sel === i) { this.openSelected(); return; }
    const c = shelfLayout(this.state.playlists).centers;
    if (Math.abs(this.state.shelfX - c[i]) < 1) { clearTimeout(this.selT); this.setState({ sel: i }); return; }
    this.snapTo(i);
  }
  openSelected() { this.openPlaylist(this.state.sel); }
  openPlaylist(i) {
    const p = this.state.playlists[i]; if (!p) return;
    clearTimeout(this.playT);
    this.stopPreview();
    // Choosing a disc plays the whole playlist (loops at the end).
    this.setTrack(0, { currentId: p.id, screen: 'tracklist', playing: false, sel: -1, repeat: 'all' });
    this.enrichList(p.songs.map((id) => SONG[id]));
    this.playT = setTimeout(() => this.fadeInAndPlay(), 900);
  }

  // ---------- new playlist draft ----------
  setDraft(patch) { this.setState({ draft: Object.assign({}, this.state.draft, patch) }); }
  addTrack(track) {
    registerSong(track);
    const songs = this.state.draft.songs.slice(), i = songs.indexOf(track.id);
    if (i >= 0) songs.splice(i, 1); else songs.push(track.id);
    if (!this.srcEnriched(track)) this.srcEnrich(track).then((s) => this.onEnriched(s));
    this.setDraft({ songs });
  }
  moveSong(i, dir) {
    const songs = this.state.draft.songs.slice(), j = i + dir;
    if (j < 0 || j >= songs.length) return;
    const t = songs[i]; songs[i] = songs[j]; songs[j] = t;
    this.setDraft({ songs });
  }
  removeSong(i) { const songs = this.state.draft.songs.slice(); songs.splice(i, 1); this.setDraft({ songs }); }

  runSearch(query) {
    clearTimeout(this.searchT);
    const q = query.trim();
    if (!q) { this.setState({ searchResults: [], searching: false }); return; }
    this.setState({ searching: true });
    this.searchT = setTimeout(() => {
      const token = (this.searchToken = (this.searchToken || 0) + 1);
      // Prefer Spotify when connected, but fall back to iTunes if it errors or
      // returns nothing, so search never comes back empty on a Spotify hiccup.
      const primary = this.state.authed ? spSearch : itSearch;
      const run = primary(q, 8)
        .then((tracks) => (tracks && tracks.length) || primary === itSearch ? tracks : itSearch(q, 8))
        .catch(() => itSearch(q, 8));
      run.then((tracks) => {
        if (token !== this.searchToken) return;
        (tracks || []).forEach(registerSong);
        this.setState({ searchResults: tracks || [], searching: false });
      }).catch(() => { if (token === this.searchToken) this.setState({ searchResults: [], searching: false }); });
    }, 280);
  }

  startDrag(i, e) {
    if (e.button != null && e.button !== 0) return;
    if (e.preventDefault) e.preventDefault();
    const t = e.currentTarget;
    const rect = t.getBoundingClientRect();
    this.dragScale = t.offsetHeight ? rect.height / t.offsetHeight : 1;
    this.dragY0 = e.clientY;
    try { t.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    window.addEventListener('pointermove', this.onDragMove);
    window.addEventListener('pointerup', this.onDragEnd);
    window.addEventListener('pointercancel', this.onDragEnd);
    this.setState({ drag: { from: i, over: i, dy: 0 } });
  }
  onDragMove(e) {
    const d = this.state.drag; if (!d) return;
    const n = this.state.draft.songs.length;
    const dy = (e.clientY - this.dragY0) / (this.dragScale || 1);
    const over = Math.max(0, Math.min(n - 1, d.from + Math.round(dy / ROW_H)));
    this.setState({ drag: { from: d.from, over, dy } });
  }
  onDragEnd() {
    window.removeEventListener('pointermove', this.onDragMove);
    window.removeEventListener('pointerup', this.onDragEnd);
    window.removeEventListener('pointercancel', this.onDragEnd);
    const d = this.state.drag; if (!d) return;
    const songs = this.state.draft.songs.slice();
    const m = songs.splice(d.from, 1)[0]; songs.splice(d.over, 0, m);
    this.setState({ drag: null, noAnim: true, draft: Object.assign({}, this.state.draft, { songs }) });
    requestAnimationFrame(() => requestAnimationFrame(() => this.setState({ noAnim: false })));
  }

  save() {
    const d = this.state.draft;
    if (!d.title.trim() || !d.songs.length) return;
    // Embed full song data so the playlist is self-contained on every device.
    const songObjs = d.songs.map((id) => {
      const s = SONG[id] || {};
      return {
        id, t: s.t || '', ar: s.ar || '', d: s.d || 30,
        cover: s.cover || null, preview: s.preview || null, album: s.album || null,
        art: s.art || null, external: !!s.external, enriched: true
      };
    });
    const meta = { title: d.title.trim(), creator: d.creator.trim(), desc: d.desc.trim(), color: d.color, font: d.font, size: d.size, thick: d.thick, passcode: (d.passcode && d.passcode.trim()) || DEFAULT_PASSCODE, order: Date.now() };

    const resetAndGo = () => this.setState({ draft: Object.assign({}, EMPTY_DRAFT, { songs: [] }), query: '', searchResults: [], screen: 'archives' });

    if (cloudEnabled()) {
      // Publish to the shared library — the live subscription adds it everywhere.
      addPlaylist(Object.assign({}, meta, { songs: songObjs }))
        .catch(() => { // Fall back to a local-only add if the write fails.
          const p = Object.assign({ id: 'u' + Date.now(), songs: d.songs.slice() }, meta);
          const playlists = this.state.playlists.concat([p]);
          this.setState({ playlists });
          this.enterArchives(playlists.length - 1, playlists);
        });
      resetAndGo();
      return;
    }

    const p = Object.assign({ id: 'u' + Date.now(), songs: d.songs.slice() }, meta);
    const playlists = this.state.playlists.concat([p]);
    this.setState({ playlists, draft: Object.assign({}, EMPTY_DRAFT, { songs: [] }), query: '', searchResults: [], screen: 'archives' });
    this.enterArchives(playlists.length - 1, playlists);
  }

  // ---------- delete current playlist (passcode-gated) ----------
  openDelete() { this.setState({ deleteOpen: true, deleteCode: '', deleteError: false }); }
  closeDelete() { this.setState({ deleteOpen: false, deleteCode: '', deleteError: false }); }
  onDeleteCode(val) {
    const code = String(val || '').replace(/\D/g, '').slice(0, 6);
    this.setState({ deleteCode: code, deleteError: false });
  }
  confirmDelete() {
    const pl = this.currentPl(); if (!pl) return;
    if (String(this.state.deleteCode) !== String(pl.passcode || DEFAULT_PASSCODE)) {
      this.setState({ deleteError: true });
      return;
    }
    // Remove from the shared library (syncs the deletion to everyone).
    if (cloudEnabled() && pl.id) deletePlaylist(pl.id).catch(() => {});
    const playlists = this.state.playlists.filter((p) => p.id !== pl.id);
    const nextId = playlists.length ? playlists[0].id : null;
    this.setState({ playlists, deleteOpen: false, deleteCode: '', deleteError: false, screen: 'archives', sel: -1 });
    if (nextId) this.setTrack(0, { currentId: nextId, playing: false });
    this.enterArchives(0, playlists);
  }

  handlers() {
    if (this._h) return this._h;
    this._h = {
      goArchives: () => this.go('archives'),
      goTracklist: () => this.go('tracklist'),
      goNew: () => this.go('new'),
      togglePlay: () => this.setPlaying(!this.state.playing),
      next: () => this.nextTrack(),
      prev: () => this.prevTrack(),
      toggleShuffle: () => this.setState({ shuffle: !this.state.shuffle }),
      toggleRepeat: () => this.setState({ repeat: this.state.repeat === 'off' ? 'all' : this.state.repeat === 'all' ? 'one' : 'off' }),
      onSeek: (e) => {
        const dur = this.effDur(); if (!dur) return;
        this.pos = (Number(e.target.value) / 1000) * dur;
        this.spBase = this.pos; this.spBaseT = performance.now() / 1000;
        this._seekUntil = performance.now() + 700;
        if (this.mode === 'spotify' && this.usingSpotify(this.currentTrack())) {
          seekTo(this.pos * 1000);
          // Don't let the 1s device poll yank the position back while the seek lands.
          this._playGuardUntil = performance.now() + 1200;
        } else if (this.mode === 'itunes' && this.audio) {
          try { this.audio.currentTime = this.pos; } catch (e2) { /* noop */ }
        }
        // Paint the ring/bar/knob now so they track the finger with no frame lag.
        const frac = Math.min(1, this.pos / dur);
        if (this.ringEl) this.ringEl.style.strokeDashoffset = (RING_C * (1 - frac)).toFixed(1);
        if (this.knobEl) this.knobEl.style.transform = 'rotate(' + (frac * 360).toFixed(2) + 'deg)';
        if (this.barEl) this.barEl.style.transform = 'scaleX(' + frac.toFixed(4) + ')';
        this.setState({ sec: Math.floor(this.pos) });
      },
      seekStart: () => { this.seeking = true; },
      seekEnd: () => { this.seeking = false; },
      onVolume: (e) => {
        clearTimeout(this._fadeT); cancelAnimationFrame(this._fadeRaf);
        const v = Math.max(0, Math.min(100, Number(e.target.value) || 0));
        this.setVol(v);
        this.setState(v > 0 ? { volume: v, lastVolume: v } : { volume: 0 });
      },
      toggleMute: () => {
        clearTimeout(this._fadeT); cancelAnimationFrame(this._fadeRaf);
        const s = this.state; const nv = s.volume > 0 ? 0 : (s.lastVolume || 70);
        this.setVol(nv);
        this.setState(s.volume > 0 ? { volume: 0, lastVolume: s.volume } : { volume: nv });
      },
      spotifyLogin: () => spLogin(),
      // Clear any stale token/player, then start a fresh authorize. Used when the
      // saved login is broken (wrong scope / bad token) so the user can always
      // trigger the Spotify login window again.
      spotifyReconnect: () => {
        try { sessionStorage.removeItem('vinyl:sp-reauth'); } catch (e) { /* noop */ }
        if (this.spPlayer) { try { this.spPlayer.disconnect(); } catch (e) { /* noop */ } }
        this.spPlayer = null; this._sdkInit = false; this.sdkDeviceId = null;
        spLogout();
        spLogin();
      },
      spotifyLogout: () => {
        spLogout(); clearInterval(this.pollT);
        if (this.spPlayer) { try { this.spPlayer.disconnect(); } catch (e) { /* noop */ } }
        this.spPlayer = null; this._sdkInit = false; this._sdkActivated = false; this.sdkDeviceId = null; this.deviceId = null;
        this.setState({ authed: false, playerReady: false, playing: false, noDevice: false, premiumError: false, needsReconnect: false });
      },
      spotifyRetryDevices: () => this.refreshDevices(),
      onCreator: (e) => this.setDraft({ creator: String(e.target.value).slice(0, 40) }),
      onPasscode: (e) => this.setDraft({ passcode: String(e.target.value).replace(/\D/g, '').slice(0, 6) }),
      shelfDown: (e) => this.shelfDown(e),
      onShelfWheel: (e) => this.onShelfWheel(e),
      shelfPrev: () => this.stepShelf(-1),
      shelfNext: () => this.stepShelf(1),
      openSelected: () => this.openSelected(),
      onTitle: (e) => this.setDraft({ title: String(e.target.value).slice(0, 40) }),
      onDesc: (e) => this.setDraft({ desc: String(e.target.value).slice(0, 160) }),
      onThick: (e) => this.setDraft({ thick: Math.max(36, Math.min(110, Number(e.target.value) || 64)) }),
      onQuery: (e) => { const q = e.target.value; this.setState({ query: q }); this.runSearch(q); },
      clearQuery: () => { this.setState({ query: '', searchResults: [], searching: false }); this.searchToken = (this.searchToken || 0) + 1; },
      save: () => this.save(),
      resetDraft: () => this.setState({ draft: Object.assign({}, EMPTY_DRAFT, { songs: [] }), query: '', searchResults: [] }),
      toggleLyrics: () => { const on = !this.state.showLyrics; this.setState({ showLyrics: on }); if (on) this.loadLyrics(this.currentTrack()); },
      openDelete: () => this.openDelete(),
      closeDelete: () => this.closeDelete(),
      onDeleteCode: (e) => this.onDeleteCode(e.target.value),
      confirmDelete: () => this.confirmDelete()
    };
    return this._h;
  }

  computed() {
    const s = this.state;
    const h = this.handlers();
    const refs = this._refs || (this._refs = {
      disc: (el) => { this.discEl = el; },
      ring: (el) => { this.ringEl = el; },
      knob: (el) => { this.knobEl = el; },
      bar: (el) => { this.barEl = el; },
      seek: (el) => { this.seekEl = el; }
    });

    // ---------- tracklist ----------
    const pl = this.currentPl();
    const col = COLOR[pl.color] || COLORS[0];
    const idx = Math.min(s.trackIdx, pl.songs.length - 1);
    const tr = SONG[pl.songs[idx]];
    const dur = this.effDur();
    const frac = dur ? Math.min(1, s.sec / dur) : 0;
    const artists = [];
    pl.songs.forEach((id) => { const a = SONG[id] && SONG[id].ar; if (a && artists.indexOf(a) < 0) artists.push(a); });
    const rows = pl.songs.map((id, i) => {
      const x = SONG[id], isCur = i === idx;
      return {
        id, song: x, num: (i + 1) + '.', title: x.t, artist: x.ar, dur: fmt(x.d),
        isCur, notCur: !isCur, titleColor: isCur ? col.acc : '#EDEDED',
        delay: (0.24 + i * 0.045).toFixed(3) + 's',
        aria: (isCur && s.playing ? 'Pause ' : 'Play ') + x.t + ' by ' + x.ar,
        play: () => this.playTrack(i)
      };
    });
    const vol = s.volume / 100;
    const isWhiteAcc = col.acc === '#FFFFFF';

    // ---------- archives ----------
    const sel = s.sel;
    const selPl = sel >= 0 ? s.playlists[sel] : null;
    const selCol = selPl ? COLOR[selPl.color] : null;
    const selFnt = selPl ? FONT[selPl.font] : FONTS[0];
    const selW = selPl ? thickOf(selPl) : 0;
    const pushAmt = 230 - selW / 2;
    const lay = shelfLayout(s.playlists);
    const focusIdx = sel >= 0 ? sel : this.nearest(s.shelfX);
    const focusCol = COLOR[(s.playlists[focusIdx] || {}).color] || COLORS[0];
    const shelf = s.playlists.map((p, i) => {
      const c = COLOR[p.color] || COLORS[0], f = FONT[p.font] || FONTS[0];
      const w = thickOf(p), isSel = i === sel;
      const push = sel < 0 ? 0 : (isSel ? -55 : (i < sel ? -pushAmt : pushAmt));
      const firstSong = SONG[p.songs[0]];
      return {
        left: lay.lefts[i], w, push, half: w / 2, coverL: (w - 300) / 2,
        delay: (0.06 + i * 0.05).toFixed(2) + 's',
        boxT: isSel ? 'translateZ(' + (-w / 2) + 'px) rotateY(-78deg)' : 'translateZ(-150px) rotateY(0deg)',
        hex: c.hex, ink: c.ink, edge: c.edge,
        title: p.title, fontCss: f.css, fontW: f.weight, fs: spineFs(p, 1), track: f.track, tcase: f.upper ? 'uppercase' : 'none',
        firstSong, coverArtist: firstSong ? firstSong.ar : '', coverInk: coverInk(firstSong ? firstSong.art : null),
        vinylX: isSel ? 168 : 0, vinylR: isSel ? 140 : 0, vinylDelay: isSel ? '.5s' : '0s',
        aria: (isSel ? 'Open ' : 'Select ') + p.title,
        openAria: 'Open ' + p.title,
        tap: () => this.tapShelf(i)
      };
    });
    const dots = s.playlists.map((p, i) => {
      const on = i === focusIdx;
      return { w: on ? 18 : 4, bg: on ? focusCol.acc : '#3A3A3C' };
    });
    // Flat list for the mobile Archives screen.
    const mobilePlaylists = s.playlists.map((p, i) => {
      const c = COLOR[p.color] || COLORS[0], f = FONT[p.font] || FONTS[0];
      const firstSong = SONG[p.songs[0]];
      return {
        id: p.id, title: p.title, creator: (p.creator || '').trim(), desc: p.desc || '',
        hex: c.hex, acc: c.acc, ink: c.ink, fontCss: f.css, fontW: f.weight,
        tcase: f.upper ? 'uppercase' : 'none', track: f.track,
        firstSong, count: p.songs.length, isCurrent: p.id === s.currentId,
        open: () => this.openPlaylist(i)
      };
    });

    // ---------- new playlist ----------
    const d = s.draft;
    const dc = COLOR[d.color] || COLORS[0], df = FONT[d.font] || FONTS[0], dz = SIZE[d.size] || SIZES[1];
    const first = d.songs.length ? SONG[d.songs[0]] : null;
    const valid = !!(d.title.trim() && d.songs.length);
    const draftIds = d.songs;
    const results = s.searchResults.map((x) => {
      const added = draftIds.indexOf(x.id) >= 0;
      return {
        id: x.id, song: x, title: x.t, artist: x.ar, dur: fmt(x.d), added, notAdded: !added,
        iconBg: added ? dc.btn : '#2C2C2E', iconInk: added ? dc.btnInk : '#F2F2F2',
        aria: (added ? 'Remove ' : 'Add ') + x.t + ' by ' + x.ar,
        add: () => this.addTrack(x)
      };
    });
    const drag = s.drag, n = d.songs.length;
    const draftRows = d.songs.map((id, i) => {
      const x = SONG[id] || { t: '', ar: '', d: 0, art: null }; let ty = 0, z = 1, shadow = 'inset 0 0 0 1px rgba(255,255,255,.04)', bg = '#111111', extra = '';
      let transition = s.noAnim ? 'none' : 'transform .26s cubic-bezier(.2,.8,.2,1), box-shadow .2s, background .2s';
      if (drag) {
        if (i === drag.from) { ty = drag.dy; z = 10; shadow = '0 18px 36px -10px rgba(0,0,0,.9), 0 0 0 1px #3A3A3C'; bg = '#1C1C1E'; extra = ' scale(1.02)'; transition = 'box-shadow .2s, background .2s'; }
        else if (drag.from < drag.over && i > drag.from && i <= drag.over) ty = -ROW_H;
        else if (drag.from > drag.over && i < drag.from && i >= drag.over) ty = ROW_H;
      }
      return {
        id, song: x, num: pad2(i + 1), title: x.t, artist: x.ar, dur: fmt(x.d), isCover: i === 0,
        bg, shadow, z, transition, transform: 'translateY(' + ty.toFixed(1) + 'px)' + extra,
        upDisabled: i === 0, downDisabled: i === n - 1,
        upColor: i === 0 ? '#3A3A3C' : '#AEAEB2', downColor: i === n - 1 ? '#3A3A3C' : '#AEAEB2',
        dragAria: 'Drag to reorder ' + x.t, upAria: 'Move ' + x.t + ' up', downAria: 'Move ' + x.t + ' down', removeAria: 'Remove ' + x.t,
        startDrag: (e) => this.startDrag(i, e),
        up: () => this.moveSong(i, -1), down: () => this.moveSong(i, 1), remove: () => this.removeSong(i)
      };
    });
    const thick = thickOf(d);
    const thickPct = ((thick - 36) / (110 - 36) * 100).toFixed(1);
    const q = s.query.trim();

    // ---------- lyrics ----------
    // Sync only makes sense with full Spotify playback; with 30s iTunes previews
    // the position doesn't match the song, so show plain (unsynced) lyrics.
    let lyricsLines = null, lyricsActive = -1, lyricsSynced = false;
    if (s.lyrics) {
      if (s.authed && s.lyrics.synced && s.lyrics.synced.length) {
        lyricsSynced = true;
        const pos = this.pos || s.sec;
        let act = -1;
        for (let i = 0; i < s.lyrics.synced.length; i++) { if (s.lyrics.synced[i].time <= pos + 0.3) act = i; else break; }
        lyricsActive = act;
        lyricsLines = s.lyrics.synced.map((ln, i) => ({ text: ln.text, active: i === act }));
      } else {
        const plain = s.lyrics.plain || (s.lyrics.synced ? s.lyrics.synced.map((l) => l.text).join('\n') : '');
        lyricsLines = plain ? plain.split('\n').map((t) => ({ text: t, active: false })) : [];
      }
    }

    return Object.assign({}, h, {
      refs,
      authed: s.authed, playerReady: s.playerReady, premiumError: s.premiumError, noDevice: s.noDevice,
      needsReconnect: s.needsReconnect, spotifyConfigured: spotifyConfigured(),
      needsConnect: spotifyConfigured() && !s.authed,
      acc: col.acc, accInk: col.btnInk,
      accGlow: rgba(col.acc, (isWhiteAcc ? 0.05 : 0.08) + (isWhiteAcc ? 0.08 : 0.17) * vol),
      navX: s.screen === 'archives' ? 0 : s.screen === 'tracklist' ? 128 : 256,
      navW: { archives: s.screen === 'archives' ? 500 : 300, tracklist: s.screen === 'tracklist' ? 500 : 300, new: s.screen === 'new' ? 500 : 300 },
      navC: { archives: s.screen === 'archives' ? '#FFFFFF' : '#8E8E93', tracklist: s.screen === 'tracklist' ? '#FFFFFF' : '#8E8E93', new: s.screen === 'new' ? '#FFFFFF' : '#8E8E93' },
      navCur: { archives: s.screen === 'archives' ? 'page' : 'false', tracklist: s.screen === 'tracklist' ? 'page' : 'false', new: s.screen === 'new' ? 'page' : 'false' },
      isTracklist: s.screen === 'tracklist', isArchives: s.screen === 'archives', isNew: s.screen === 'new',

      gapRings: gapRings(pl.songs),
      labelSongA: s.labelSongA || tr, labelSongB: s.labelSongB || s.labelSongA || tr,
      labelAOp: s.labelFront === 'a' ? 1 : 0, labelBOp: s.labelFront === 'b' ? 1 : 0,
      armDeg: s.playing ? (-4 + 28 * frac).toFixed(2) : -14,
      volume: s.volume,
      volTrack: 'linear-gradient(90deg, ' + col.acc + ' 0 ' + s.volume + '%, #2C2C2E ' + s.volume + '% 100%)',
      volHigh: s.volume >= 50, volLow: s.volume > 0 && s.volume < 50, volMuted: s.volume === 0,
      muteAria: s.volume === 0 ? 'Unmute' : 'Mute',
      volIconColor: s.volume === 0 ? '#8E8E93' : '#EDEDED',
      plTitle: pl.title,
      titleSize: titleFs(pl.title),
      plArtists: artists.slice(0, 4).join(', ') + (artists.length > 4 ? ' + ' + (artists.length - 4) + ' more' : ''),
      plDesc: (pl.desc && pl.desc.trim()) ? pl.desc.trim() : '',
      plCreator: pl.creator && pl.creator.trim() ? pl.creator.trim() : '',
      rows,
      showLyrics: s.showLyrics, lyricsLoading: s.lyricsLoading, lyricsLines, lyricsActive, lyricsSynced, lyricsId: s.lyricsId,
      eqState: s.playing ? '' : 'is-paused',
      curNum: (idx + 1) + '.', curSong: tr, curTitle: tr ? tr.t : '', curArtist: tr ? tr.ar : '',
      isPlaying: s.playing, isPaused: !s.playing, playAria: s.playing ? 'Pause' : 'Play',
      shufflePressed: s.shuffle ? 'true' : 'false', shuffleColor: s.shuffle ? col.acc : '#8E8E93',
      repeatAria: s.repeat === 'off' ? 'Repeat off' : s.repeat === 'all' ? 'Repeat all' : 'Repeat one',
      repeatColor: s.repeat !== 'off' ? col.acc : '#8E8E93', repeatOne: s.repeat === 'one',
      timeNow: fmt(s.sec), timeTotal: fmt(dur), progressFrac: frac,
      deleteOpen: s.deleteOpen, deleteCode: s.deleteCode, deleteError: s.deleteError,
      deleteTitle: pl.title, deleteValid: String(s.deleteCode).length === 6,

      pvOp: selPl ? 1 : 0, pvScale: selPl ? 1 : 0.8,
      pvSong: selPl ? SONG[selPl.songs[0]] : null,
      ledBg: selPl ? selCol.acc : '#2C2C2E',
      ledGlow: selPl ? '0 0 8px 1px ' + rgba(selCol.acc, 0.8) : 'none',
      miniArm: selPl ? 24 : 2,
      shelf, dots, mobilePlaylists,
      trackW: lay.width,
      trackX: (SHELF_CX - s.shelfX).toFixed(1),
      trackTransition: s.shelfAnim === 'snap' ? 'transform .7s cubic-bezier(.2,.85,.25,1)' : s.shelfAnim === 'wheel' ? 'transform .18s ease-out' : 'none',
      shelfCursor: s.shelfDrag ? 'grabbing' : 'grab',
      hasSel: !!selPl,
      selFont: selFnt.css, selWeight: selFnt.weight, selTrack: selFnt.track, selCase: selFnt.upper ? 'uppercase' : 'none',
      selTitle: selPl ? selPl.title : '',
      selCreator: selPl && selPl.creator ? selPl.creator.trim() : '',
      selDesc: selPl ? selPl.desc : '',
      nextDisabled: !selPl,
      nextBg: selPl ? selCol.btn : '#1C1C1E',
      nextInk: selPl ? selCol.btnInk : '#636366',
      nextShadow: selPl ? '0 12px 32px -10px ' + rgba(selCol.btn, 0.55) : 'inset 0 0 0 1px rgba(255,255,255,.06)',
      nextCls: selPl ? 'is-ready' : '',
      nextArrowX: selPl ? 3 : 0,

      npSpineW: Math.round(thick * 0.8),
      npShift: first ? -35 : 0,
      npHex: dc.hex, npInk: dc.ink, npEdge: dc.edge,
      npFont: df.css, npFontW: df.weight, npTrack: df.track, npCase: df.upper ? 'uppercase' : 'none',
      npFs: spineFs({ title: d.title.trim() || 'Untitled', font: d.font, size: d.size, thick: d.thick }, 0.8),
      npTitle: d.title.trim() || 'Untitled',
      npFirstSong: first,
      npCoverArtist: first ? first.ar : '', npCoverInk: coverInk(first ? first.art : null),
      npVinylX: first ? 70 : 0, npVinylR: first ? 160 : 0,
      npColorName: dc.name.toUpperCase(),
      hasSongs: n > 0, noSongs: n === 0,
      swatches: COLORS.map((c) => {
        const on = c.id === d.color;
        return {
          name: c.name, hex: c.hex, ink: c.ink, on, pressed: on ? 'true' : 'false', scale: on ? 1.14 : 1,
          ring: on ? '0 0 0 2px #000000, 0 0 0 4px #FFFFFF' : (c.id === 'black' ? 'inset 0 0 0 1px rgba(255,255,255,.3)' : 'none'),
          pick: () => this.setDraft({ color: c.id })
        };
      }),
      fontChips: FONTS.map((f) => {
        const on = f.id === d.font;
        return { name: f.name, css: f.css, weight: f.weight, pressed: on ? 'true' : 'false', bg: on ? '#FFFFFF' : '#1C1C1E', color: on ? '#000000' : '#F2F2F2', ring: on ? 'none' : 'inset 0 0 0 1px rgba(255,255,255,.05)', pick: () => this.setDraft({ font: f.id }) };
      }),
      sizeOpts: SIZES.map((z) => {
        const on = z.id === d.size;
        return { label: z.name, aria: z.label, pressed: on ? 'true' : 'false', weight: on ? 600 : 400, pick: () => this.setDraft({ size: z.id }) };
      }),
      sizeX: (SIZES.indexOf(dz) * 100) + '%',
      draftThick: thick,
      thickTrack: 'linear-gradient(90deg, ' + dc.btn + ' 0 ' + thickPct + '%, #2C2C2E ' + thickPct + '% 100%)',
      draftTitle: d.title, draftCreator: d.creator, draftPasscode: d.passcode, draftDesc: d.desc,
      draftFontCss: df.css, draftFontW: df.weight, draftTrack: df.track, draftCase: df.upper ? 'uppercase' : 'none',
      draftMeta: n + ' SONGS · ' + totalMin(d.songs) + ' MIN',
      query: s.query, hasQuery: q.length > 0, results, searching: s.searching,
      searchPlaceholder: s.authed ? 'Search Spotify for songs or artists' : 'Search Apple Music for songs or artists',
      searchPlaceholderShort: s.authed ? 'Search Spotify' : 'Search Apple Music',
      noResults: q.length > 0 && !s.searching && results.length === 0,
      draftRows,
      coverBadgeBg: dc.btn, coverBadgeInk: dc.btnInk,
      saveDisabled: !valid,
      saveBg: valid ? dc.btn : '#1C1C1E', saveInk: valid ? dc.btnInk : '#636366',
      saveShadow: valid ? '0 12px 32px -10px ' + rgba(dc.btn, 0.55) : 'inset 0 0 0 1px rgba(255,255,255,.06)',
      saveCls: valid ? 'is-ready' : ''
    });
  }

  debugBadge() {
    const s = this.state;
    const cur = this.currentTrack();
    const line = [
      'authed=' + (s.authed ? 'Y' : 'N'),
      'ready=' + (s.playerReady ? 'Y' : 'N'),
      'dev=' + (this.sdkDeviceId ? 'sdk' : (this.deviceId ? 'ext' : 'none')),
      'mode=' + (this.mode || '-'),
      'uri=' + (cur && cur.uri ? 'Y' : 'N'),
      'streaming=' + (hasStreaming() ? 'Y' : 'N'),
      'enr=' + lastEnrichInfo(),
      'sdk=' + (this._sdk || '-')
    ].join('  ');
    return (
      <div style={{ position: 'fixed', left: 8, bottom: 8, zIndex: 9999, maxWidth: '96vw', padding: '6px 10px', borderRadius: 8, background: 'rgba(0,0,0,.82)', color: '#8f8', font: '11px/1.4 ui-monospace, Menlo, monospace', border: '1px solid rgba(255,255,255,.15)', pointerEvents: 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        🩺 {line}
      </div>
    );
  }
  render() {
    const v = this.computed();
    const dbg = this.debugBadge(); // TEMP: always visible while diagnosing Spotify
    if (this.state.isMobile) {
      return (<>
        <MobileShell v={v} />
        <ConnectSpotify v={v} />
        <DeleteModal v={v} />
        {dbg}
      </>);
    }
    return (<>
      <div className="viewport">
        <div className="stage" style={{ transform: `scale(${this.state.scale})` }}>
          <div style={{
            width: STAGE_W + 'px', height: STAGE_H + 'px', position: 'relative', overflow: 'hidden',
            background: '#000000', color: '#F2F2F2',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif",
            WebkitFontSmoothing: 'antialiased', fontFeatureSettings: "'cv11','ss01'"
          }}>
            <Nav v={v} />
            {v.isTracklist && <TracklistScreen v={v} />}
            {v.isArchives && <ArchivesScreen v={v} />}
            {v.isNew && <NewPlaylistScreen v={v} />}
          </div>
        </div>
      </div>
      <ConnectSpotify v={v} />
      <DeleteModal v={v} />
      {dbg}
    </>);
  }
}
