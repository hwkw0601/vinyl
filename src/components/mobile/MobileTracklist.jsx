import { coverBg } from '../../lib/art.js';
import Lyrics from '../Lyrics.jsx';

export default function MobileTracklist({ v }) {
  return (
    <div className="a-screen">
      {/* Hero vinyl */}
      <div style={{ width: 'min(70vw, 300px)', aspectRatio: '1 / 1', margin: '6px auto 0', position: 'relative' }}>
        <div aria-hidden="true" style={{ position: 'absolute', inset: '-16%', borderRadius: '50%', background: `radial-gradient(closest-side, ${v.accGlow}, rgba(0,0,0,0) 70%)`, transition: 'background .8s ease', pointerEvents: 'none' }} />
        <div ref={v.refs.disc} aria-hidden="true" style={{ position: 'absolute', inset: 0, borderRadius: '50%', willChange: 'transform' }}>
          <div className="vinyl-tex" style={{ position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: '0 0 0 1px rgba(255,255,255,.16), 0 18px 44px rgba(0,0,0,.7)' }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: v.gapRings }} />
            <div style={{ position: 'absolute', left: '32%', top: '32%', width: '36%', height: '36%', borderRadius: '50%', overflow: 'hidden', boxShadow: '0 0 0 1px rgba(0,0,0,.6)' }}>
              <div style={{ position: 'absolute', inset: 0, ...coverBg(v.labelSongA), opacity: v.labelAOp, transition: 'opacity .8s ease' }} />
              <div style={{ position: 'absolute', inset: 0, ...coverBg(v.labelSongB), opacity: v.labelBOp, transition: 'opacity .8s ease' }} />
              <div className="grain" style={{ position: 'absolute', inset: 0 }} />
              <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle closest-side, transparent 0 86%, rgba(0,0,0,.3) 100%)' }} />
            </div>
            <div style={{ position: 'absolute', left: '48%', top: '48%', width: '4%', height: '4%', borderRadius: '50%', background: '#0A0A0A', boxShadow: '0 0 0 1px rgba(255,255,255,.25)' }} />
          </div>
        </div>
      </div>

      {/* Playlist info */}
      <h1 style={{ margin: '18px 0 0', fontWeight: 700, fontSize: '30px', lineHeight: '1', letterSpacing: '-0.02em', textTransform: 'uppercase', color: '#EDEDED', textAlign: 'center' }}>{v.plTitle}</h1>
      {v.plDesc && <p style={{ margin: '10px 0 0', fontSize: '13px', lineHeight: '1.5', color: '#8E8E93', textAlign: 'center' }}>{v.plDesc}</p>}
      {v.plCreator && <p style={{ margin: (v.plDesc ? '4px' : '10px') + ' 0 0', fontSize: '13px', color: '#8E8E93', textAlign: 'center' }}>By {v.plCreator}</p>}

      {/* Now playing */}
      <div style={{ marginTop: '18px', textAlign: 'center' }}>
        <div style={{ fontSize: '16px', fontWeight: 600, color: '#F2F2F2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{v.curTitle}</div>
        <div style={{ fontSize: '12px', letterSpacing: '.04em', textTransform: 'uppercase', color: '#8E8E93', marginTop: '3px' }}>{v.curArtist}</div>
      </div>

      {/* Seek */}
      <div style={{ position: 'relative', height: '22px', marginTop: '14px' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: '9px', height: '3px', borderRadius: '2px', background: '#1F1F21' }}>
          <div ref={v.refs.bar} style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', background: v.acc, transformOrigin: '0 50%', transform: 'scaleX(0)', transition: 'background .6s' }} />
        </div>
        <input ref={v.refs.seek} className="seek" type="range" min="0" max="1000" step="1" aria-label="Seek" onChange={v.onSeek} onPointerDown={v.seekStart} onPointerUp={v.seekEnd} style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '22px', opacity: 0 }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontVariantNumeric: 'tabular-nums' }}>
        <span style={{ color: v.acc, fontWeight: 600 }}>{v.timeNow}</span>
        <span style={{ color: '#8E8E93' }}>{v.timeTotal}</span>
      </div>

      {/* Transport */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', marginTop: '12px' }}>
        <button className="btn press" onClick={v.toggleShuffle} aria-label="Shuffle" aria-pressed={v.shufflePressed} style={{ width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: v.shuffleColor }}>
          <svg className="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 14 4 4-4 4" /><path d="m18 2 4 4-4 4" /><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" /><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" /><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" /></svg>
        </button>
        <button className="btn press" onClick={v.prev} aria-label="Previous track" style={{ width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: v.acc }}>
          <svg className="icf" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="3" height="16" rx="1" /><path d="M20 5.2v13.6a1 1 0 0 1-1.55.83L8.6 12.83a1 1 0 0 1 0-1.66l9.85-6.8A1 1 0 0 1 20 5.2z" /></svg>
        </button>
        <button className="btn press" onClick={v.togglePlay} aria-label={v.playAria} style={{ width: '68px', height: '68px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: v.acc, boxShadow: `inset 0 0 0 2px ${v.acc}` }}>
          {v.isPlaying
            ? <svg className="icf" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="4" width="4.5" height="16" rx="1.2" /><rect x="14" y="4" width="4.5" height="16" rx="1.2" /></svg>
            : <svg className="icf" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" style={{ marginLeft: '3px' }}><path d="M7 4.7v14.6a1 1 0 0 0 1.53.85l11.5-7.3a1 1 0 0 0 0-1.7L8.53 3.85A1 1 0 0 0 7 4.7z" /></svg>}
        </button>
        <button className="btn press" onClick={v.next} aria-label="Next track" style={{ width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: v.acc }}>
          <svg className="icf" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="17" y="4" width="3" height="16" rx="1" /><path d="M4 5.2v13.6a1 1 0 0 0 1.55.83l9.85-6.8a1 1 0 0 0 0-1.66L5.55 4.37A1 1 0 0 0 4 5.2z" /></svg>
        </button>
        <button className="btn press" onClick={v.toggleRepeat} aria-label={v.repeatAria} style={{ position: 'relative', width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: v.repeatColor }}>
          <svg className="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="m17 2 4 4-4 4" /><path d="M3 11v-1a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v1a4 4 0 0 1-4 4H3" /></svg>
          {v.repeatOne && <span aria-hidden="true" style={{ position: 'absolute', right: '6px', top: '7px', width: '12px', height: '12px', borderRadius: '50%', background: v.acc, color: v.accInk, fontSize: '8px', fontWeight: 700, lineHeight: '12px', textAlign: 'center' }}>1</span>}
        </button>
      </div>

      {/* Tracklist */}
      <div style={{ marginTop: '22px', display: 'flex', justifyContent: 'center', gap: '22px' }}>
        <button className="btn" onClick={() => { if (v.showLyrics) v.toggleLyrics(); }} style={{ fontSize: '12px', fontWeight: 500, letterSpacing: '.02em', color: v.showLyrics ? '#6E6E73' : v.acc, transition: 'color .3s' }}>TRACKLIST</button>
        <button className="btn" onClick={() => { if (!v.showLyrics) v.toggleLyrics(); }} style={{ fontSize: '12px', fontWeight: 500, letterSpacing: '.02em', color: v.showLyrics ? v.acc : '#6E6E73', transition: 'color .3s' }}>LYRICS</button>
      </div>
      {v.showLyrics ? (
        <div style={{ height: '58vh', marginTop: '10px' }}><Lyrics v={v} size="mobile" /></div>
      ) : (
      <ol style={{ listStyle: 'none', margin: '8px 0 0', padding: 0 }}>
        {v.rows.map((row) => (
          <li key={row.id}>
            <button className="btn hov" onClick={row.play} aria-label={row.aria} style={{ width: '100%', height: '58px', display: 'flex', alignItems: 'center', gap: '14px', padding: '0 4px', boxSizing: 'border-box', borderRadius: '8px' }}>
              <span style={{ width: '22px', flexShrink: 0, fontSize: '12px', fontWeight: 500, color: '#8E8E93', fontVariantNumeric: 'tabular-nums', display: 'flex', justifyContent: 'center' }}>
                {row.isCur
                  ? <span className={`eq ${v.eqState}`} aria-hidden="true"><i style={{ background: v.acc }} /><i style={{ background: v.acc }} /><i style={{ background: v.acc }} /></span>
                  : <span>{row.num}</span>}
              </span>
              <span aria-hidden="true" style={{ position: 'relative', width: '40px', height: '40px', flexShrink: 0, borderRadius: '3px', overflow: 'hidden', boxShadow: 'inset 0 0 0 .5px rgba(255,255,255,.12)', ...coverBg(row.song) }} />
              <span style={{ flex: 1, minWidth: 0, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <span style={{ fontSize: '14px', fontWeight: 500, letterSpacing: '.01em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: row.titleColor }}>{row.title}</span>
                <span style={{ fontSize: '10px', letterSpacing: '.05em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#8E8E93' }}>{row.artist}</span>
              </span>
              <span style={{ fontSize: '12px', fontWeight: 500, color: v.acc, fontVariantNumeric: 'tabular-nums' }}>{row.dur}</span>
            </button>
          </li>
        ))}
      </ol>
      )}
      <div style={{ marginTop: '14px', textAlign: 'center' }}>
        <button className="btn" onClick={v.openDelete} style={{ fontSize: '12px', fontWeight: 500, letterSpacing: '.02em', textTransform: 'uppercase', color: v.acc, textDecoration: 'underline', textUnderlineOffset: '3px' }}>Delete Playlist</button>
      </div>
    </div>
  );
}
