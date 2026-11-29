// Shared cloud library: a Firebase Firestore "playlists" collection that every
// visitor reads and writes, so a playlist one person adds syncs live to all
// devices. Config comes from Vite env vars (set in a local .env for builds here,
// or as Netlify environment variables). When no config is present the app simply
// runs without sync (built-in playlists only).
import { initializeApp } from 'firebase/app';
import {
  getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp
} from 'firebase/firestore';

const cfg = {
  apiKey: import.meta.env.VITE_FB_API_KEY,
  authDomain: import.meta.env.VITE_FB_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FB_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FB_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FB_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FB_APP_ID
};

let db = null;
export function cloudEnabled() { return !!(cfg.apiKey && cfg.projectId); }

if (cloudEnabled()) {
  try {
    const app = initializeApp(cfg);
    db = getFirestore(app);
  } catch (e) {
    db = null;
  }
}

// Live subscription to the shared playlists, oldest first. Returns an unsubscribe fn.
export function subscribePlaylists(onData, onError) {
  if (!db) return () => {};
  const q = query(collection(db, 'playlists'), orderBy('createdAt', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      const out = [];
      snap.forEach((d) => out.push(Object.assign({ _docId: d.id }, d.data())));
      onData(out);
    },
    (err) => { if (onError) onError(err); }
  );
}

// Add a playlist to the shared library (songs are embedded so any device can play it).
export function addPlaylist(playlist) {
  if (!db) return Promise.reject(new Error('cloud disabled'));
  return addDoc(collection(db, 'playlists'), Object.assign({}, playlist, { createdAt: serverTimestamp() }));
}
