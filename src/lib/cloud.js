// Shared cloud library: a Firebase Firestore "playlists" collection that every
// visitor reads and writes, so a playlist one person adds syncs live to all
// devices. Config comes from Vite env vars (set in a local .env for builds here,
// or as Netlify environment variables). When no config is present the app simply
// runs without sync (built-in playlists only).
import { initializeApp } from 'firebase/app';
import {
  getFirestore, collection, doc, addDoc, setDoc, deleteDoc,
  onSnapshot, query, orderBy, serverTimestamp
} from 'firebase/firestore';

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

// Live subscription to the shared playlists, in display order. Returns an unsubscribe fn.
export function subscribePlaylists(onData, onError) {
  if (!db) return () => {};
  const q = query(collection(db, 'playlists'), orderBy('order', 'asc'));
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

// Add a user playlist to the shared library (songs are embedded so any device can play it).
export function addPlaylist(playlist) {
  if (!db) return Promise.reject(new Error('cloud disabled'));
  return addDoc(collection(db, 'playlists'), Object.assign({}, playlist, { createdAt: serverTimestamp() }));
}

// Write a playlist at a fixed id (used to seed the built-in defaults once).
export function setPlaylist(id, playlist) {
  if (!db) return Promise.reject(new Error('cloud disabled'));
  return setDoc(doc(db, 'playlists', id), Object.assign({}, playlist, { createdAt: serverTimestamp() }));
}

// Permanently remove a playlist from the shared library (syncs to all devices).
export function deletePlaylist(id) {
  if (!db) return Promise.reject(new Error('cloud disabled'));
  return deleteDoc(doc(db, 'playlists', id));
}
