// Local persistence: the app's "database" lives in the browser's localStorage,
// so every change a user makes on their device is saved and restored on reload.
// Bump this when the default library changes so old saved state is discarded.
const KEY = 'vinyl-archive:v2';

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    /* private mode / quota — ignore, app still works in-memory */
  }
}

export function clearState() {
  try { localStorage.removeItem(KEY); } catch (e) { /* noop */ }
}
