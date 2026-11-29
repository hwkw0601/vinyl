# Vinyl Archive

A faithful, working implementation of the **Vinyl Archive** design — a turntable-style
music app (built for iPad landscape, 1194 × 834) — wired to a **real music source** so the
album covers and the music itself are real, not mock-ups.

Three screens:

- **Tracklist** — a physics-driven spinning record with a tonearm, a progress ring, a
  live tracklist, and a full transport bar (play/pause, prev/next, shuffle, repeat, seek,
  volume).
- **Archives** — a 3D shelf of playlist spines you can drag, swipe, wheel or step through;
  the selected disc flips open to reveal its cover and slides its vinyl out.
- **New Playlist** — a cover designer (side colour, title font, size, spine thickness) plus
  live song search, drag-to-reorder, and save-to-Archives.

## The music source

Covers and playback come from the public **iTunes Search API** — no API key, CORS-enabled,
and it returns real album artwork plus a ~30-second preview stream per track.

- Each track in the demo library is matched on iTunes to pull its **real album cover** and
  **playable preview audio** (`src/lib/itunes.js`).
- The transport bar plays the real preview through an `<audio>` element.
- The New Playlist search queries iTunes live, so you can add **any** real song.
- The design's original generated-gradient covers remain as a graceful fallback whenever a
  lookup misses or the network is unavailable, so the UI always looks complete.

> Note: the preview length (~30s) is what the player's clock/ring reflect while a preview
> plays; the catalog length is still shown in the tracklist rows.

## Run it

```bash
npm install
npm run dev
```

Then open the printed URL. For a production build:

```bash
npm run build && npm run preview
```

The app auto-scales the fixed 1194 × 834 canvas to fit any window.

## Structure

```
src/
  App.jsx                     state engine, rAF physics, real-audio playback
  index.css                   global styles, fonts, keyframes, vinyl/grain textures
  data/library.js             colours, fonts, sizes, demo songs & seed playlists
  lib/art.js                  layout/render helpers (gradients, spine sizing, cover styling)
  lib/itunes.js               iTunes Search API client (covers + previews + live search)
  components/
    Nav.jsx
    TracklistScreen.jsx
    ArchivesScreen.jsx
    NewPlaylistScreen.jsx
```

Built with Vite + React.
