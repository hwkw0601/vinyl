import { coverBg } from '../lib/art.js';
import Lyrics from './Lyrics.jsx';

export default function TracklistScreen({ v }) {
  return (
    <section className="a-screen" aria-label="Tracklist" style={{ position: 'absolute', left: 0, top: 0, width: '1194px', height: '834px' }}>

      {/* Turntable */}
      <div className="a-disc" style={{ position: 'absolute', left: '-60px', top: '117px', width: '580px', height: '580px' }}>
        <div aria-hidden="true" style={{ position: 'absolute', left: '-100px', top: '-100px', width: '780px', height: '780px', borderRadius: '50%', background: `radial-gradient(closest-side, ${v.accGlow}, rgba(0,0,0,0) 72%)`, transition: 'background .8s ease', pointerEvents: 'none' }} />
        <div ref={v.refs.disc} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: '580px', height: '580px', borderRadius: '50%', background: '#18181A', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.1)', willChange: 'transform' }}>
          <div className="vinyl-tex" style={{ position: 'absolute', left: '10px', top: '10px', width: '560px', height: '560px', borderRadius: '50%', boxShadow: '0 0 0 1px rgba(255,255,255,.16), 0 24px 50px rgba(0,0,0,.7)' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: '560px', height: '560px', borderRadius: '50%', background: v.gapRings }} />
            {/* Center label — the real album cover of the playing track, cross-fading */}
            <div style={{ position: 'absolute', left: '180px', top: '180px', width: '200px', height: '200px', borderRadius: '50%', overflow: 'hidden', boxShadow: '0 0 0 1px rgba(0,0,0,.6)' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, width: '200px', height: '200px', ...coverBg(v.labelSongA), opacity: v.labelAOp, transition: 'opacity .8s ease' }} />
              <div style={{ position: 'absolute', left: 0, top: 0, width: '200px', height: '200px', ...coverBg(v.labelSongB), opacity: v.labelBOp, transition: 'opacity .8s ease' }} />
              <div className="grain" style={{ position: 'absolute', left: 0, top: 0, width: '200px', height: '200px' }} />
              <div style={{ position: 'absolute', left: 0, top: 0, width: '200px', height: '200px', borderRadius: '50%', background: 'radial-gradient(circle closest-side, transparent 0 90%, rgba(0,0,0,.28) 100%)' }} />
            </div>
          </div>
        </div>
        <div aria-hidden="true" style={{ position: 'absolute', left: '10px', top: '10px', width: '560px', height: '560px', borderRadius: '50%', background: 'conic-gradient(from 210deg, transparent 0deg, rgba(255,255,255,.16) 26deg, rgba(255,255,255,.04) 48deg, transparent 66deg, transparent 180deg, rgba(255,255,255,.12) 208deg, rgba(255,255,255,.03) 230deg, transparent 248deg)', pointerEvents: 'none' }} />
        <div aria-hidden="true" style={{ position: 'absolute', left: '283px', top: '283px', width: '14px', height: '14px', borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #F2F2F7, #8E8E93 45%, #3A3A3C)', boxShadow: '0 1px 3px rgba(0,0,0,.7)' }} />
      </div>

      {/* Progress ring */}
      <svg className="a-fade" aria-hidden="true" width="640" height="640" viewBox="0 0 640 640" style={{ position: 'absolute', left: '-90px', top: '87px', transform: 'rotate(-90deg)', overflow: 'visible', animationDelay: '.4s' }}>
        <circle cx="320" cy="320" r="300" style={{ fill: 'none', stroke: 'rgba(255,255,255,.07)', strokeWidth: 1 }} />
        <circle ref={v.refs.ring} cx="320" cy="320" r="300" style={{ fill: 'none', stroke: v.acc, strokeWidth: 2.5, strokeLinecap: 'round', strokeDasharray: 1885, strokeDashoffset: 1885, transition: 'stroke .6s' }} />
        <g ref={v.refs.knob} style={{ transformBox: 'view-box', transformOrigin: '320px 320px', transform: 'rotate(0deg)' }}>
          <circle cx="620" cy="320" r="6.5" style={{ fill: '#000000', stroke: '#F2F2F2', strokeWidth: 2 }} />
        </g>
      </svg>

      {/* Tonearm assembly */}
      <div aria-hidden="true" className="a-arm" style={{ position: 'absolute', left: '438px', top: '115px', width: '84px', height: '84px', borderRadius: '50%', background: '#161618', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.08), 0 10px 30px rgba(0,0,0,.6)' }}>
        <div style={{ position: 'absolute', left: '15px', top: '15px', width: '54px', height: '54px', borderRadius: '50%', background: 'conic-gradient(from 20deg, #2C2C2E, #8E8E93, #3A3A3C, #AEAEB2, #2C2C2E, #6E6E73, #2C2C2E)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.55)' }} />
      </div>
      <div aria-hidden="true" className="a-arm" style={{ position: 'absolute', left: '520px', top: '186px', width: '22px', height: '22px', borderRadius: '50%', background: '#1C1C1E', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.1)' }}>
        <div style={{ position: 'absolute', left: '10px', top: '3px', width: '2px', height: '7px', borderRadius: '1px', background: '#AEAEB2' }} />
      </div>
      <div aria-hidden="true" style={{ position: 'absolute', left: '480px', top: '157px', width: 0, height: 0, transform: `rotate(${v.armDeg}deg)`, transition: 'transform 1.4s cubic-bezier(.45,.05,.2,1)' }}>
        <div style={{ position: 'absolute', left: '-13px', top: '-80px', width: '26px', height: '46px', borderRadius: '6px', background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.28) 0 1px, transparent 1px 4px), linear-gradient(90deg, #3A3A3C, #C7C7CC 40%, #8E8E93 65%, #2C2C2E)' }} />
        <div style={{ position: 'absolute', left: '-4px', top: '-36px', width: '8px', height: '12px', background: '#636366' }} />
        <div style={{ position: 'absolute', left: '-3.5px', top: '-26px', width: '7px', height: '292px', borderRadius: '4px', background: 'linear-gradient(90deg, #636366, #F2F2F7 42%, #AEAEB2 62%, #545458)', boxShadow: '4px 8px 14px rgba(0,0,0,.55)' }} />
        <div style={{ position: 'absolute', left: '-15px', top: '258px', width: '30px', height: '50px', borderRadius: '5px', background: 'linear-gradient(90deg, #AEAEB2, #F2F2F7 45%, #C7C7CC)', boxShadow: '4px 10px 16px rgba(0,0,0,.6)' }} />
        <div style={{ position: 'absolute', left: '13px', top: '266px', width: '16px', height: '4px', borderRadius: '2px', background: '#D1D1D6' }} />
        <div style={{ position: 'absolute', left: '-9px', top: '296px', width: '18px', height: '14px', borderRadius: '2px', background: v.acc, transition: 'background .6s' }} />
        <div style={{ position: 'absolute', left: '-1.5px', top: '309px', width: '3px', height: '4px', borderRadius: '1px', background: '#E5E5EA' }} />
        <div style={{ position: 'absolute', left: '-11px', top: '-11px', width: '22px', height: '22px', borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFFFFF, #AEAEB2 45%, #3A3A3C)', boxShadow: '0 2px 6px rgba(0,0,0,.6)' }} />
      </div>

      {/* Title + tracklist */}
      <div style={{ position: 'absolute', left: '648px', top: '112px', width: '496px', height: '620px', display: 'flex', flexDirection: 'column' }}>
        <h1 className="a-up" style={{ margin: 0, fontFamily: "'Inter', -apple-system, sans-serif", fontWeight: 700, fontSize: v.titleSize + 'px', lineHeight: '.93', letterSpacing: '-0.03em', textTransform: 'uppercase', color: '#EDEDED', overflowWrap: 'anywhere', animationDelay: '.08s' }}>{v.plTitle}</h1>
        {v.plDesc && <p className="a-up" style={{ margin: '16px 0 0', fontSize: '13px', lineHeight: '1.55', fontWeight: 400, letterSpacing: '.01em', color: '#8E8E93', animationDelay: '.16s' }}>{v.plDesc}</p>}
        {v.plCreator && <p className="a-up" style={{ margin: (v.plDesc ? '4px' : '16px') + ' 0 0', fontSize: '13px', lineHeight: '1.55', fontWeight: 400, letterSpacing: '.01em', color: '#8E8E93', animationDelay: '.19s' }}>By {v.plCreator}</p>}
        <div className="a-up" style={{ marginTop: '30px', paddingLeft: '4px', display: 'flex', gap: '20px', animationDelay: '.22s' }}>
          <button className="btn" onClick={() => { if (v.showLyrics) v.toggleLyrics(); }} style={{ fontSize: '12px', fontWeight: 500, letterSpacing: '.02em', color: v.showLyrics ? '#6E6E73' : v.acc, transition: 'color .3s' }}>TRACKLIST</button>
          <button className="btn" onClick={() => { if (!v.showLyrics) v.toggleLyrics(); }} style={{ fontSize: '12px', fontWeight: 500, letterSpacing: '.02em', color: v.showLyrics ? v.acc : '#6E6E73', transition: 'color .3s' }}>LYRICS</button>
        </div>
        {v.showLyrics ? (
          <div style={{ flex: 1, minHeight: 0, marginTop: '10px' }}><Lyrics v={v} /></div>
        ) : (
        <ol className="scroll-y" style={{ listStyle: 'none', margin: '10px 0 0', padding: '0 0 12px', flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {v.rows.map((row) => (
            <li key={row.id} className="a-row" style={{ animationDelay: row.delay }}>
              <button className="btn hov" onClick={row.play} aria-label={row.aria} style={{ width: '100%', height: '52px', display: 'flex', alignItems: 'center', gap: '16px', padding: '0 4px', boxSizing: 'border-box', borderRadius: '6px' }}>
                <span style={{ width: '26px', flexShrink: 0, fontSize: '12px', fontWeight: 500, color: '#8E8E93', fontVariantNumeric: 'tabular-nums' }}>
                  {row.isCur
                    ? <span className={`eq ${v.eqState}`} aria-hidden="true"><i style={{ background: v.acc }} /><i style={{ background: v.acc }} /><i style={{ background: v.acc }} /></span>
                    : <span>{row.num}</span>}
                </span>
                <span aria-hidden="true" style={{ position: 'relative', width: '34px', height: '34px', flexShrink: 0, borderRadius: '2px', overflow: 'hidden', boxShadow: 'inset 0 0 0 .5px rgba(255,255,255,.12)', ...coverBg(row.song) }}>
                  {!(row.song && row.song.cover) && <span className="grain" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} />}
                </span>
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 500, letterSpacing: '.01em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: row.titleColor, transition: 'color .4s' }}>{row.title}</span>
                  <span style={{ fontSize: '9.5px', fontWeight: 400, letterSpacing: '.05em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#8E8E93' }}>{row.artist}</span>
                </span>
                <span style={{ fontSize: '12px', fontWeight: 500, color: v.acc, fontVariantNumeric: 'tabular-nums' }}>{row.dur}</span>
              </button>
            </li>
          ))}
        </ol>
        )}
        <button className="btn" onClick={v.openDelete} style={{ marginTop: '10px', alignSelf: 'flex-start', fontSize: '12px', fontWeight: 500, letterSpacing: '.02em', textTransform: 'uppercase', color: v.acc, textDecoration: 'underline', textUnderlineOffset: '3px', transition: 'color .6s' }}>Delete Playlist</button>
      </div>

      {/* Player bar */}
      <div className="a-bar" style={{ position: 'absolute', left: 0, top: '750px', width: '1194px', height: '84px', background: '#0E0E0F', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.05)' }}>
        <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: '1194px', height: '2px', background: '#1F1F21' }}>
          <div ref={v.refs.bar} style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', background: v.acc, transformOrigin: '0 50%', transform: 'scaleX(0)', transition: 'background .6s' }} />
        </div>
        <input ref={v.refs.seek} className="seek" type="range" min="0" max="1000" step="1" aria-label="Seek" onChange={v.onSeek} onPointerDown={v.seekStart} onPointerUp={v.seekEnd} style={{ position: 'absolute', left: 0, top: '-7px', width: '100%', height: '16px', opacity: 0, zIndex: 2 }} />
        <div style={{ height: '100%', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto minmax(0,1fr)', alignItems: 'center', gap: '24px', padding: '0 44px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0 }}>
            <span style={{ fontSize: '12px', fontWeight: 500, color: '#8E8E93', fontVariantNumeric: 'tabular-nums' }}>{v.curNum}</span>
            <span aria-hidden="true" style={{ position: 'relative', width: '40px', height: '40px', flexShrink: 0, borderRadius: '2px', overflow: 'hidden', boxShadow: 'inset 0 0 0 .5px rgba(255,255,255,.12)', ...coverBg(v.curSong) }}>
              {!(v.curSong && v.curSong.cover) && <span className="grain" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} />}
            </span>
            <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span style={{ fontSize: '13px', fontWeight: 500, letterSpacing: '.01em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#EDEDED' }}>{v.curTitle}</span>
              <span style={{ fontSize: '9.5px', letterSpacing: '.05em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#8E8E93' }}>{v.curArtist}</span>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button className="btn press" onClick={v.toggleShuffle} aria-label="Shuffle" aria-pressed={v.shufflePressed} style={{ width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: v.shuffleColor }}>
              <svg className="ic" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 14 4 4-4 4" /><path d="m18 2 4 4-4 4" /><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" /><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" /><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" /></svg>
            </button>
            <button className="btn press" onClick={v.prev} aria-label="Previous track" style={{ width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: v.acc }}>
              <svg className="icf" width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="3" height="16" rx="1" /><path d="M20 5.2v13.6a1 1 0 0 1-1.55.83L8.6 12.83a1 1 0 0 1 0-1.66l9.85-6.8A1 1 0 0 1 20 5.2z" /></svg>
            </button>
            <button className="btn press" onClick={v.togglePlay} aria-label={v.playAria} style={{ width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: v.acc }}>
              <span style={{ width: '36px', height: '36px', borderRadius: '50%', boxShadow: `inset 0 0 0 1.6px ${v.acc}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {v.isPlaying
                  ? <svg className="icf" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="4" width="4.5" height="16" rx="1.2" /><rect x="14" y="4" width="4.5" height="16" rx="1.2" /></svg>
                  : <svg className="icf" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" style={{ marginLeft: '2px' }}><path d="M7 4.7v14.6a1 1 0 0 0 1.53.85l11.5-7.3a1 1 0 0 0 0-1.7L8.53 3.85A1 1 0 0 0 7 4.7z" /></svg>}
              </span>
            </button>
            <button className="btn press" onClick={v.next} aria-label="Next track" style={{ width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: v.acc }}>
              <svg className="icf" width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><rect x="17" y="4" width="3" height="16" rx="1" /><path d="M4 5.2v13.6a1 1 0 0 0 1.55.83l9.85-6.8a1 1 0 0 0 0-1.66L5.55 4.37A1 1 0 0 0 4 5.2z" /></svg>
            </button>
            <button className="btn press" onClick={v.toggleRepeat} aria-label={v.repeatAria} style={{ position: 'relative', width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: v.repeatColor }}>
              <svg className="ic" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="m17 2 4 4-4 4" /><path d="M3 11v-1a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v1a4 4 0 0 1-4 4H3" /></svg>
              {v.repeatOne && <span className="a-pop" aria-hidden="true" style={{ position: 'absolute', right: '7px', top: '8px', width: '12px', height: '12px', borderRadius: '50%', background: v.acc, color: v.accInk, fontSize: '8px', fontWeight: 700, lineHeight: '12px', textAlign: 'center' }}>1</span>}
            </button>
          </div>
          <div style={{ justifySelf: 'end', display: 'flex', alignItems: 'center', gap: '22px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: v.acc }}>{v.timeNow} <span style={{ fontWeight: 500, color: '#8E8E93' }}>/ {v.timeTotal}</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <button className="btn press" onClick={v.toggleMute} aria-label={v.muteAria} style={{ width: '36px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: v.volIconColor }}>
                {v.volHigh && <svg className="ic" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" style={{ fill: 'currentColor' }} /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></svg>}
                {v.volLow && <svg className="ic" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" style={{ fill: 'currentColor' }} /><path d="M15.5 8.5a5 5 0 0 1 0 7" /></svg>}
                {v.volMuted && <svg className="ic" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" style={{ fill: 'currentColor' }} /><path d="m16 9 5 6" /><path d="m21 9-5 6" /></svg>}
              </button>
              <input className="hrange" type="range" min="0" max="100" step="1" value={v.volume} onChange={v.onVolume} aria-label="Volume" style={{ width: '96px', color: v.acc, background: v.volTrack }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
