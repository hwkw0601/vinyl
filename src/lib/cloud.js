// Shared cloud library: a Firebase Firestore "playlists" collection that every
// visitor reads and writes, so a playlist one person adds syncs live to all
// devices. Config comes from Vite env vars (set in a local .env for builds here,
// or as Netlify environment variables). When no config is present the app simply
// runs without sync (built-in playlists only).
//
// Firebase is a large dependency, so it is loaded *lazily* via dynamic import():
// the app shell and first screen render immediately from the built-in seeds, and
// the Firestore SDK (its own chunk) is fetched in the background, then the live
// subscription takes over. This keeps the initial payload small on mobile.

// Firebase web config is public by design (security is enforced by Firestore
// rules, not by hiding these values), so it is safe to commit. Env vars override.
const cfg = {
  apiKey: import.meta.env.VITE_FB_API_KEY || 'AIzaSyDh16bmh-oNVTOy5P_TP6zUPnCqUwEL5Iw',
  authDomain: import.meta.env.VITE_FB_AUTH_DOMAIN || 'vinyl-91b0c.firebaseapp.com',
  projectId: import.meta.env.VITE_FB_PROJECT_ID || 'vinyl-91b0c',
  storageBucket: import.meta.env.VITE_FB_STORAGE_BUCKET || 'vinyl-91b0c.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FB_MESSAGING_SENDER_ID || '313200312896',
  appId: import.meta.env.VITE_FB_APP_ID || '1:313200312896:web:3fac0c2c930dae78d3d5a5'
};

export function cloudEnabled() { return !!(cfg.apiKey && cfg.projectId); }

// Lazily load Firebase and open the Firestore handle, once. Resolves to an
// object with { db, fs } where fs holds the Firestore functions we use, or to
// null if cloud is disabled or the SDK fails to load.
let _ready = null;
function ensureDb() {
  if (_ready) return _ready;
  if (!cloudEnabled()) { _ready = Promise.resolve(null); return _ready; }
  _ready = Promise.all([
    import('firebase/app'),
    import('firebase/firestore')
  ]).then(([appMod, fs]) => {
    try {
      const app = appMod.initializeApp(cfg);
      const db = fs.getFirestore(app);
      return { db, fs };
    } catch (e) {
      return null;
    }
  }).catch(() => null);
  return _ready;
}

// Warm the SDK in the background without blocking first paint. Call after mount.
export function preloadCloud() { ensureDb(); }

// Live subscription to the shared playlists, in display order. Returns an
// unsubscribe fn synchronously; the real listener attaches once Firebase loads.
export function subscribePlaylists(onData, onError) {
  let cancelled = false;
  let realUnsub = null;
  ensureDb().then((h) => {
    if (!h || cancelled) return;
    const { db, fs } = h;
    const q = fs.query(fs.collection(db, 'playlists'), fs.orderBy('order', 'asc'));
    realUnsub = fs.onSnapshot(
      q,
      (snap) => {
        const out = [];
        snap.forEach((d) => out.push(Object.assign({ _docId: d.id }, d.data())));
        onData(out);
      },
      (err) => { if (onError) onError(err); }
    );
    if (cancelled && realUnsub) realUnsub();
  }).catch((err) => { if (onError) onError(err); });
  return () => { cancelled = true; if (realUnsub) realUnsub(); };
}

// Add a user playlist to the shared library (songs are embedded so any device can play it).
export function addPlaylist(playlist) {
  return ensureDb().then((h) => {
    if (!h) throw new Error('cloud disabled');
    const { db, fs } = h;
    return fs.addDoc(fs.collection(db, 'playlists'), Object.assign({}, playlist, { createdAt: fs.serverTimestamp() }));
  });
}

// Write a playlist at a fixed id (used to seed the built-in defaults once).
export function setPlaylist(id, playlist) {
  return ensureDb().then((h) => {
    if (!h) throw new Error('cloud disabled');
    const { db, fs } = h;
    return fs.setDoc(fs.doc(db, 'playlists', id), Object.assign({}, playlist, { createdAt: fs.serverTimestamp() }));
  });
}

// Permanently remove a playlist from the shared library (syncs to all devices).
export function deletePlaylist(id) {
  return ensureDb().then((h) => {
    if (!h) throw new Error('cloud disabled');
    const { db, fs } = h;
    return fs.deleteDoc(fs.doc(db, 'playlists', id));
  });
}
