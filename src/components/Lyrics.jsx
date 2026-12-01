import { useEffect, useRef } from 'react';

// Renders lyrics for the current track. Synced lyrics highlight + auto-scroll the
// current line; plain lyrics show as static text.
export default function Lyrics({ v, size }) {
  const ref = useRef(null);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const el = box.querySelector('[data-active="1"]');
    if (el && el.scrollIntoView) {
      try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* noop */ }
    }
  }, [v.lyricsActive, v.lyricsId, v.showLyrics]);

  const muted = { height: '100%', minHeight: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8E8E93', fontSize: '14px', textAlign: 'center' };
  if (v.lyricsLoading) return <div style={muted}>Loading lyrics…</div>;
  if (!v.lyricsLines || !v.lyricsLines.length) {
    return <div style={muted}>No lyrics found for this track.</div>;
  }

  const fs = size === 'mobile' ? '17px' : '18px';
  return (
    <div ref={ref} className="scroll-y" style={{ height: '100%', minHeight: 0, overflowY: 'auto', padding: '6px 2px 24px', WebkitMaskImage: 'linear-gradient(180deg, transparent 0, #000 7%, #000 90%, transparent 100%)', maskImage: 'linear-gradient(180deg, transparent 0, #000 7%, #000 90%, transparent 100%)' }}>
      {v.lyricsLines.map((ln, i) => (
        <p
          key={i}
          data-active={ln.active ? '1' : '0'}
          style={{
            margin: '0 0 15px', fontSize: fs, lineHeight: 1.35,
            fontWeight: ln.active ? 700 : 500,
            letterSpacing: '-0.01em',
            color: ln.active ? v.acc : (v.lyricsSynced ? '#5A5A5E' : '#C7C7CC'),
            transition: 'color .35s, opacity .35s',
            textAlign: size === 'mobile' ? 'center' : 'left'
          }}
        >{ln.text || '♪'}</p>
      ))}
      {v.lyricsSynced && <div style={{ marginTop: '8px', fontSize: '10px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#48484A' }}>Lyrics via lrclib</div>}
    </div>
  );
}
