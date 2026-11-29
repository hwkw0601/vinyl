import { coverBg } from '../../lib/art.js';

export default function MobileArchives({ v }) {
  return (
    <div className="a-screen">
      <div style={{ padding: '4px 0 2px' }}>
        <h1 style={{ margin: 0, fontSize: '26px', fontWeight: 700, letterSpacing: '-0.02em', textTransform: 'uppercase', color: '#EDEDED' }}>Archives</h1>
        <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#8E8E93' }}>Choose a disc to play it.</p>
      </div>

      <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {v.mobilePlaylists.map((p) => (
          <button key={p.id} className="btn hov" onClick={p.open} aria-label={'Open ' + p.title} style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '14px', background: '#131315', boxShadow: p.isCurrent ? `inset 0 0 0 1px ${p.acc}` : 'inset 0 0 0 1px rgba(255,255,255,.05)' }}>
            {/* Spine chip */}
            <span aria-hidden="true" style={{ width: '14px', height: '64px', flexShrink: 0, borderRadius: '3px', background: p.hex, boxShadow: p.hex === '#141414' ? 'inset 0 0 0 1px rgba(255,255,255,.2)' : 'none' }} />
            {/* Cover */}
            <span aria-hidden="true" style={{ position: 'relative', width: '64px', height: '64px', flexShrink: 0, borderRadius: '6px', overflow: 'hidden', boxShadow: 'inset 0 0 0 .5px rgba(255,255,255,.1)', ...coverBg(p.firstSong) }}>
              {!(p.firstSong && p.firstSong.cover) && <span className="grain" style={{ position: 'absolute', inset: 0 }} />}
            </span>
            {/* Text */}
            <span style={{ flex: 1, minWidth: 0, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontFamily: p.fontCss, fontWeight: p.fontW, fontSize: '16px', letterSpacing: p.track, textTransform: p.tcase, color: '#F2F2F2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.title}</span>
              <span style={{ fontSize: '12px', color: '#8E8E93', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.desc}</span>
              <span style={{ fontSize: '10px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#636366' }}>{(p.creator ? p.creator + ' · ' : '') + p.count + ' songs'}</span>
            </span>
            {/* Play */}
            <span aria-hidden="true" style={{ width: '38px', height: '38px', flexShrink: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.acc, boxShadow: `inset 0 0 0 1.4px ${p.acc}` }}>
              <svg className="icf" width="14" height="14" viewBox="0 0 24 24"><path d="M7 4.7v14.6a1 1 0 0 0 1.53.85l11.5-7.3a1 1 0 0 0 0-1.7L8.53 3.85A1 1 0 0 0 7 4.7z" /></svg>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
